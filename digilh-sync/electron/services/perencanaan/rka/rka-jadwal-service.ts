import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncJadwalSchema } from '@electron/validator/perencanaan/jadwal';
import { STATUS } from '@shared/status';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import type { JadwalAnggranSipd } from '@shared/types/sipd-perencanaan/rka/jadwal';
import { getAppConfig } from '@shared/utils/app-config';
import { and, desc, eq, gt, inArray, isNotNull, lt, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import { stgRiJadwal } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';

export interface ScrapeJadwalParams {
	tahun: number;
}

export const scrapeJadwal = async (params: ScrapeJadwalParams) => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeJadwal');

	const res = await sipdRiFetch.post({ route: 'listJadwalAnggaran', tahun, id_daerah: idDaerah });
	const items = res?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Master Jadwal yang didapat.');
	}

	const insertValues = items.map((item) => {
		const idJadwalNum = Number(item.id_jadwal || item.id_tahap || 0);

		const namaStr = String(
			item.nama_sub_tahap || item.nama_tahap || item.nama_jadwal_murni || `Jadwal ID ${idJadwalNum}`
		);
		return {
			tahun,
			idJadwal: idJadwalNum,
			nama: namaStr,
			status: 'new',
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeJadwal',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiJadwal)
				.values(chunk)
				.onConflictDoUpdate({
					target: [stgRiJadwal.idJadwal],
					set: {
						nama: sql`excluded.${sql.raw(stgRiJadwal.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiJadwal.rawJson.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeJadwal');
	return { count: items.length };
};

export type PaginateStagedJadwalParams = PaginationParams & { tahun?: number };

export const paginateStagedJadwal = async (params: PaginateStagedJadwalParams = {}) => {
	const limit = params.limit;
	const cursor = params.cursor;
	const tahun = params.tahun || new Date().getFullYear();

	const conditions = [eq(stgRiJadwal.tahun, tahun)];
	if (cursor !== null && cursor !== undefined) conditions.push(lt(stgRiJadwal.id, cursor));

	const basQuery = db
		.select({
			id: stgRiJadwal.id,
			idJadwal: stgRiJadwal.idJadwal,
			nama: stgRiJadwal.nama,
			status: stgRiJadwal.status
		})
		.from(stgRiJadwal)
		.where(and(...conditions));
	if (limit) {
		const rows = await basQuery
			.orderBy(desc(stgRiJadwal.id))
			.limit(limit + 1)
			.all();
		const hasMore = rows.length > limit;
		const items = hasMore ? rows.slice(0, limit) : rows;

		const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;

		return { items, nextCursor, hasMore };
	}
	const items = await basQuery.orderBy(desc(stgRiJadwal.idJadwal)).all();
	return { items, nextCursor: null, hasMore: false };
};

export const getJadwalAktifSipd = async (
	tahun: number
): Promise<({ idJadwal: number; nama: string } & JadwalAnggranSipd) | null> => {
	try {
		const targetIdDaerah = getAppConfig().id_daerah;
		const res = await sipdRiFetch.post({
			route: 'jadwalAnggaranAktif',
			tahun,
			id_daerah: targetIdDaerah
		});
		const items = res.data || [];
		if (!Array.isArray(items) || items.length === 0) return null;

		const activeItem = items[0];

		if (!activeItem) return null;

		const idJadwal = Number(activeItem.id_jadwal);
		const nama = String(
			activeItem.nama_sub_tahap ||
				activeItem.nama_tahap ||
				activeItem.nama_jadwal_murni ||
				`Jadwal ${idJadwal}`
		);

		return { ...activeItem, idJadwal, nama };
	} catch (err) {
		console.error('[SIPD-RI Scraper] Gagal mengambil Jadwal Aktif:', err);
		return null;
	}
};

export const getActiveJadwal = getJadwalAktifSipd;

export type CompareJadwalParams = { tahun?: number };

export const compareJadwal = async (params: CompareJadwalParams) => {
	sendProcess.start(params, 'compareJadwal');
	const { tahun: tahunParam } = params;
	const tahun = tahunParam ?? new Date().getFullYear();
	const res = await db
		.update(stgRiJadwal)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiJadwal.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiJadwal.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiJadwal.syncedHash.name)} != hex(sha3(${sql.raw(stgRiJadwal.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiJadwal.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiJadwal.syncedHash.name)} = hex(sha3(${sql.raw(stgRiJadwal.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiJadwal.status.name)}
			END`
		})
		.where(and(eq(stgRiJadwal.tahun, tahun), isNotNull(stgRiJadwal.rawJson)));

	sendProcess.success('Berhasil compare jadwal', 'compareJadwal');
	return { rowsAffected: res.rowsAffected };
};

export type SyncJadwalParams = CommonSyncParams;

export const syncJadwal = async (params: SyncJadwalParams) => {
	sendProcess.start(params, 'syncJadwal');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [
		eq(stgRiJadwal.tahun, tahun),
		isNotNull(stgRiJadwal.rawJson)
	];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiJadwal.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiJadwal.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiJadwal)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiJadwal.id, lastId)];

		const data = await db
			.select()
			.from(stgRiJadwal)
			.where(and(...condition))
			.orderBy(stgRiJadwal.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncJadwalSchema>[] = data.map((item) => {
			const doc: JadwalAnggranSipd = JSON.parse(item.rawJson || '{}');
			const id = uuidV7FromNumberId(doc.id_jadwal);
			const tahapId = uuidV7FromNumberId(doc.id_tahap);

			return {
				geserKhusus: doc.geser_khusus,
				id,
				isPerubahan: doc.is_perubahan,
				namaSubTahap: doc.nama_sub_tahap,
				namaTahap: doc.nama_tahap?.trim() || null,
				sipdId: doc.id_jadwal,
				tahun: doc.tahun,
				tahapId: tahapId,
				waktuMulai: `${doc.waktu_mulai}+8`,
				// waktuMulai: `${doc.waktu_mulai}+8`,
				waktuSelesai: `${doc.waktu_selesai}+8`,
				// waktuSelesai: `${doc.waktu_selesai}+8`,
				isSipd: 1,
				status: doc.is_locked ? STATUS.LOCKED : STATUS.ACTIVE
				// sipdJadwalPenatausahaanId: item.idJadwalPeta ?? undefined,
				// sipdJadwalPenatausahaan: item.namaJadwalPeta ?? undefined
			};
		});

		const validData = SyncJadwalSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncJadwal', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiJadwal)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgRiJadwal.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgRiJadwal.id, lastId), lte(stgRiJadwal.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncJadwal', count, total);
	}

	sendProcess.success('Berhasil sync jadwal', 'syncJadwal');
	return { rowsAffected: count };
};
