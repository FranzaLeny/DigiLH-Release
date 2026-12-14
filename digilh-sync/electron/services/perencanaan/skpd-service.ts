import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncSkpdSchema } from '@electron/validator/perencanaan';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import { getAppConfig } from '@shared/utils/app-config';
import { DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT } from '@shared/utils/pagination-constants';
import { and, desc, eq, gt, inArray, lt, lte, type SQL, sql } from 'drizzle-orm';
import type * as z from 'zod';

import { db } from '../../db/connection';
import { stgRiSkpd } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeSkpdParams {
	tahun: number;
}

export const scrapeSkpd = async (params: ScrapeSkpdParams) => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeSkpd');

	const res = await sipdRiFetch.post({
		route: 'listSkpd',
		tahun,
		id_daerah: idDaerah,
		length: 100000,
		start: 0,
		deleted_data: false
	});
	const resNew = await sipdRiFetch.post({
		route: 'listNewSkpd',
		tahun,
		id_daerah: idDaerah,
		length: 100000,
		start: 0,
		deleted_data: false
	});

	const items = resNew?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Master SKPD yang didapat.');
	}

	const unitMap = new Map((res?.data?.data || []).map((i: { id_unit: number }) => [i.id_unit, i]));

	const insertValues = items.map((_item) => {
		const data = unitMap.get(_item.id_unit);
		const item = { ...data, ..._item };

		return {
			tahun,
			idSkpd: item.id_unit,
			idSubSkpd: item.id_skpd,
			kode: item.kode_skpd || '',
			nama: item.nama_skpd || '',
			status: 'new',
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeSkpd',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiSkpd)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgRiSkpd.idSkpd, stgRiSkpd.idSubSkpd],
					set: {
						tahun: sql`excluded.${sql.raw(stgRiSkpd.tahun.name)}`,
						kode: sql`excluded.${sql.raw(stgRiSkpd.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiSkpd.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiSkpd.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiSkpd.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	unitMap.clear();

	sendProcess.success(items.length, 'scrapeSkpd');
	return { count: items.length };
};

export type PaginateStagedSkpdParams = PaginationParams & { tahun?: number };

export const paginateStagedSkpd = async (params: PaginateStagedSkpdParams = {}) => {
	const limit = Math.min(params.limit || DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT);
	const cursor = params.cursor;
	const tahun = params.tahun || new Date().getFullYear();

	const conditions = [eq(stgRiSkpd.tahun, tahun)];
	if (cursor !== null && cursor !== undefined) conditions.push(lt(stgRiSkpd.id, Number(cursor)));

	const rows = await db
		.select({
			id: stgRiSkpd.id,
			kode: stgRiSkpd.kode,
			nama: sql<string>`${stgRiSkpd.kode} || '-' || ${stgRiSkpd.nama}`,
			status: stgRiSkpd.status
		})
		.from(stgRiSkpd)
		.where(and(...conditions))
		.orderBy(desc(stgRiSkpd.id))
		.limit(limit + 1)
		.all();

	const hasMore = rows.length > limit;
	const items = hasMore ? rows.slice(0, limit) : rows;

	const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;

	return { items, nextCursor, hasMore };
};

export type SyncSkpdParams = CommonSyncParams;

export const syncSkpd = async (params: SyncSkpdParams) => {
	sendProcess.start(params, 'syncSkpd');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;
	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiSkpd.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiSkpd.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiSkpd.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiSkpd)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiSkpd.id, lastId)];

		const data = await db
			.select()
			.from(stgRiSkpd)
			.where(and(...condition))
			.orderBy(stgRiSkpd.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncSkpdSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);

			const id = uuidV7FromNumberId(doc.id_skpd);
			const skpdId =
				doc.id_unit && doc.id_skpd && doc.id_unit !== doc.id_skpd
					? uuidV7FromNumberId(doc.id_unit)
					: null;
			return {
				id,
				kode: doc.kode_skpd || item.kode,
				nama: doc.nama_skpd || item.nama,
				skpdId,
				singkatan: doc.nama_skpd_alias || null,
				isSkpd: doc.is_skpd ?? (doc.id_unit === doc.id_skpd ? 1 : 0),
				status: 1,
				sipdDaerahId: doc.id_daerah ? Number(doc.id_daerah) : null,
				sipdKecamatanId: doc.id_kecamatan ? Number(doc.id_kecamatan) : null,
				sipdId: Number(doc.id_skpd),
				sipdSkpdId: Number(doc.id_unit),
				sipdBidurIds: Array.isArray(doc.bidang_urusan_ids) ? doc.bidang_urusan_ids : []
			};
		});

		const validData = SyncSkpdSchema.array().parse(payload);
		const res = await apiFetch.sync({ route: 'syncSkpd', payload: validData });
		count += res.length;
		sendProcess.progress('syncSkpd', count, total);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiSkpd)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgRiSkpd.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgRiSkpd.id, lastId), lte(stgRiSkpd.id, maxId)));

		lastId = maxId;
	}

	sendProcess.success(`Berhasil sync ${count} SKPD`, 'syncSkpd');
	return { rowsAffected: count };
};

export type CompareSkpdParams = { tahun?: number };

export const compareSkpd = async (params: CompareSkpdParams) => {
	sendProcess.start(params, 'compareSkpd');
	const res = await db
		.update(stgRiSkpd)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiSkpd.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiSkpd.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSkpd.syncedHash.name)} != hex(sha3(${sql.raw(stgRiSkpd.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiSkpd.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSkpd.syncedHash.name)} = hex(sha3(${sql.raw(stgRiSkpd.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiSkpd.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare SKPD', 'compareSkpd');
	return { rowsAffected: res.rowsAffected };
};
