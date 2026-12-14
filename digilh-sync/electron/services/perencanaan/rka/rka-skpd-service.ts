import { apiFetch } from '@electron/fetchers/api';
import {
	generateIdDaerahKabKota,
	generateRkaSkpdId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSkpdSchema } from '@electron/validator/perencanaan/rka-skpd';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import { getAppConfig } from '@shared/utils/app-config';
import { DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT } from '@shared/utils/pagination-constants';
import { and, desc, eq, gt, inArray, lt, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import { stgRiRkaSkpd } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';
import { getJadwalAktifSipd } from './rka-jadwal-service';

export interface ScrapeRkaSkpdParams {
	tahun: number;
	idUnit?: number;
	idJadwal?: number;
}

// Scrap RKA SKPD (Belanja SKPD per Daerah)
export const scrapeRkaSkpd = async (params: ScrapeRkaSkpdParams) => {
	const { tahun, idUnit, idJadwal: idJadwalParam } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSkpd');

	let idJadwal = idJadwalParam;
	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}

	if (!idJadwal) {
		idJadwal = activeJadwal.idJadwal;
	}

	const res = await sipdRiFetch.post({
		route: 'listBelanjaSkpd',
		tahun,
		id_daerah: idDaerah,
		id_unit: idUnit,
		id_level: 5,
		search: '',
		limit: 1000,
		offset: 0,
		is_anggaran: 1,
		id_user: 0
	});

	const items = res?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data RKA SKPD yang didapat.');
	}

	const insertValues = items.map((item) => {
		return {
			tahun,
			idSkpd: Number(item.id_skpd || idUnit),
			idJadwal: idJadwal,
			status: 'new',
			nama: String(item.nama_skpd || ''),
			kode: String(item.kode_skpd || ''),
			pagu: Number(item.set_pagu_skpd || item.pagu_murni || item.set_pagu_giat || 0),
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSkpd',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiRkaSkpd)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgRiRkaSkpd.idSkpd, stgRiRkaSkpd.idJadwal],
					set: {
						status: 'updated',
						pagu: sql`excluded.${sql.raw(stgRiRkaSkpd.pagu.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSkpd.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSkpd.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeRkaSkpd');
	return { count: items.length };
};

export type PaginateStagedRkaSkpdParams = PaginationParams & { idJadwal?: number };

export const paginateStagedRkaSkpd = async (params: PaginateStagedRkaSkpdParams) => {
	const { limit = DEFAULT_PAGINATION_LIMIT, cursor = null, idJadwal } = params;
	const effectiveLimit = Math.min(limit, MAX_PAGINATION_LIMIT);
	const conditions: SQL[] = [];
	if (idJadwal) {
		conditions.push(eq(stgRiRkaSkpd.idJadwal, idJadwal));
	}
	if (!idJadwal) {
		const [activeJadwal] = await db
			.select({ idJadwal: stgRiRkaSkpd.idJadwal })
			.from(stgRiRkaSkpd)
			.orderBy(desc(stgRiRkaSkpd.idJadwal))
			.limit(1);
		if (!activeJadwal) {
			throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
		}
		conditions.push(eq(stgRiRkaSkpd.idJadwal, activeJadwal.idJadwal));
	}
	if (cursor) conditions.push(lt(stgRiRkaSkpd.id, cursor));

	const baseQuery = db
		.select({
			id: stgRiRkaSkpd.id,
			idSkpd: stgRiRkaSkpd.idSkpd,
			pagu: stgRiRkaSkpd.pagu,
			status: stgRiRkaSkpd.status,
			nama: stgRiRkaSkpd.nama,
			kode: stgRiRkaSkpd.kode
		})
		.from(stgRiRkaSkpd)
		.where(and(...conditions))
		.orderBy(desc(stgRiRkaSkpd.id));

	const rows = await baseQuery.limit(effectiveLimit + 1).all();

	const hasMore = rows.length > effectiveLimit;
	const items = hasMore ? rows.slice(0, effectiveLimit) : rows;

	const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;

	return { items, nextCursor, hasMore };
};

export type SyncRkaSkpdParams = CommonSyncParams & { idJadwal?: number; idSkpd?: number };

export const syncRkaSkpd = async (params: SyncRkaSkpdParams) => {
	sendProcess.start(params, 'syncRkaSkpd');
	const { tahun: tahunParam, idJadwal, status: statusFilter, ids, idSkpd } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaSkpd.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSkpd.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSkpd.idSkpd, idSkpd));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSkpd.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSkpd.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSkpd)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiRkaSkpd.id, lastId)];

		const data = await db
			.select()
			.from(stgRiRkaSkpd)
			.where(and(...condition))
			.orderBy(stgRiRkaSkpd.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSkpdSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const skpdIdNum = Number(doc.id_skpd || item.idSkpd);
			const unitIdNum = Number(doc.id_unit || item.idSkpd);
			const id = generateRkaSkpdId({ id_skpd: skpdIdNum }, { id_jadwal: item.idJadwal });
			const daerahId = generateIdDaerahKabKota(doc.id_daerah);
			return {
				id,
				tahun: Number(item.tahun),
				daerahId: daerahId,
				skpdId: uuidV7FromNumberId(skpdIdNum),
				unitId: uuidV7FromNumberId(unitIdNum),
				batasanPagu: Number(doc.set_pagu_skpd || item.pagu || 0),
				pagu: Number(doc.pagu || item.pagu || 0),
				paguMurni: doc.pagu_murni ? Number(doc.pagu_murni) : null,
				jadwalId: uuidV7FromNumberId(item.idJadwal)
			};
		});

		const validData = SyncRkaSkpdSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSkpd', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSkpd)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSkpd.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSkpd.id, lastId), lte(stgRiRkaSkpd.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSkpd', count, total);
	}

	sendProcess.success('Berhasil sync RKA SKPD', 'syncRkaSkpd');
	return { rowsAffected: count };
};

export type CompareRkaSkpdParams = { tahun?: number; idJadwal?: number; idSkpd?: number };

export const compareRkaSkpd = async (params: CompareRkaSkpdParams) => {
	sendProcess.start(params, 'compareRkaSkpd');
	const res = await db
		.update(stgRiRkaSkpd)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSkpd.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSkpd.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSkpd.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSkpd.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSkpd.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSkpd.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSkpd.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSkpd.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA SKPD', 'compareRkaSkpd');
	return { rowsAffected: res.rowsAffected };
};
