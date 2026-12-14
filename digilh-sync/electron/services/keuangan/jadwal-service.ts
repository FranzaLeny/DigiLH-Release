import { db } from '@electron/db/connection';
import { stgRiJadwal } from '@electron/db/schema';
import { apiFetch } from '@electron/fetchers/api';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncJadwalSchema } from '@electron/validator/perencanaan/jadwal';
import { STATUS } from '@shared/status';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import type { JadwalPergeseranDpa } from '@shared/types/sipd-penatausahaan/dpa';
import type { JadwalAnggranSipd } from '@shared/types/sipd-perencanaan/rka/jadwal';
import { getAppConfig } from '@shared/utils/app-config';
import { DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT } from '@shared/utils/pagination-constants';
import { and, desc, eq, gt, inArray, isNotNull, lt, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

export type ScrapeJadwalPetaParams = { tahun: number };

export const scrapeJadwalPeta = async (
	params: ScrapeJadwalPetaParams
): Promise<{ success: boolean; count: number }> => {
	const { tahun } = params;
	const { batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeJadwalPeta');

	const res = await sipdPetaFetch.get({ route: 'getJadwalPergeseranDpa', tahun });
	const sipdJadwalIds = res.map((d) => Number(d.id_jadwal_sipd));

	if (res.length === 0) {
		throw new Error('Tidak ada data jadwal yang didapat');
	}
	const exits = await db
		.select()
		.from(stgRiJadwal)
		.where(and(eq(stgRiJadwal.tahun, tahun), inArray(stgRiJadwal.idJadwal, sipdJadwalIds)));
	const items = res.filter((d) => exits.some((e) => e.idJadwal === Number(d.id_jadwal_sipd)));
	if (items.length === 0) {
		throw new Error('Tidak ada data jadwal yang sesuai, pastikan Jadwal Perencanaan sudah di sync');
	}
	const insertValues = items.map((item) => {
		return {
			tahun: tahun,
			idJadwal: Number(item.id_jadwal_sipd),
			idJadwalPeta: Number(item.id_jadwal),
			nama: item.tahapan || item.jadwal_sipd_penatausahaan || '',
			namaJadwalPeta: item.jadwal_sipd_penatausahaan || '',
			status: 'new',
			statusPeta: 'new',
			rawJsonPeta: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeJadwalPeta',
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
						idJadwalPeta: sql`excluded.${sql.raw(stgRiJadwal.idJadwalPeta.name)}`,
						namaJadwalPeta: sql`excluded.${sql.raw(stgRiJadwal.namaJadwalPeta.name)}`,
						statusPeta: sql`excluded.${sql.raw(stgRiJadwal.statusPeta.name)}`,
						rawJsonPeta: sql`excluded.${sql.raw(stgRiJadwal.rawJsonPeta.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiJadwal.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(insertValues.length, 'scrapeJadwalPeta');
	return { success: true, count: insertValues.length };
};

export type PaginateStagedJadwalPetaParams = PaginationParams & { tahun?: number };

export const paginateStagedJadwal = async (params: PaginateStagedJadwalPetaParams = {}) => {
	const { limit, cursor, tahun = new Date().getFullYear() } = params;

	const conditions = [eq(stgRiJadwal.tahun, tahun), isNotNull(stgRiJadwal.idJadwalPeta)];
	if (cursor !== null && cursor !== undefined) conditions.push(lt(stgRiJadwal.id, Number(cursor)));

	const baseQuery = db
		.select({
			id: stgRiJadwal.id,
			idJadwal: stgRiJadwal.idJadwal,
			idJadwalPeta: stgRiJadwal.idJadwalPeta,
			nama: stgRiJadwal.nama,
			namaJadwalPeta: stgRiJadwal.namaJadwalPeta,
			status: sql<string>`coalesce(${stgRiJadwal.statusPeta}, 'new')`
		})
		.from(stgRiJadwal)
		.where(and(...conditions))
		.orderBy(desc(stgRiJadwal.id));

	const effectiveLimit = Math.min(limit || DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT);
	const rows = await baseQuery.limit(effectiveLimit + 1).all();

	const hasMore = rows.length > effectiveLimit;
	const items = hasMore ? rows.slice(0, effectiveLimit) : rows;

	const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;

	return {
		items: items?.map((d) => ({
			...d,
			idJadwalPeta: d.idJadwalPeta || d.idJadwal,
			nama: d.namaJadwalPeta || d.nama
		})),
		nextCursor,
		hasMore
	};
};

export const getJadwalPetaAktif = async ({ tahun }: { tahun: number }) => {
	const listJadwal = await sipdPetaFetch.get({ route: 'getJadwalPergeseranDpa', tahun });
	let jadwal = listJadwal[0];

	for (let i = 1; i < listJadwal.length; i++) {
		const currentId = Number(listJadwal[i].id_jadwal);
		if (currentId > jadwal.id_jadwal) {
			jadwal = listJadwal[i];
		}
	}
	if (!jadwal) {
		throw new Error('Tidak ada data jadwal yang didapat.');
	}
	return jadwal;
};

export type CompareJadwalPetaParams = { tahun?: number };

export const compareJadwalPeta = async (params: CompareJadwalPetaParams = {}) => {
	sendProcess.start(params, 'compareJadwalPeta');
	const { tahun = new Date().getFullYear() } = params;
	const res = await db
		.update(stgRiJadwal)
		.set({
			statusPeta: sql`CASE 
				WHEN ${sql.raw(stgRiJadwal.syncedHashPeta.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiJadwal.syncedHashPeta.name)} IS NOT NULL AND ${sql.raw(stgRiJadwal.syncedHashPeta.name)} != hex(sha3(${sql.raw(stgRiJadwal.rawJsonPeta.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiJadwal.syncedHashPeta.name)} IS NOT NULL AND ${sql.raw(stgRiJadwal.syncedHashPeta.name)} = hex(sha3(${sql.raw(stgRiJadwal.rawJsonPeta.name)}, 256)) THEN 'synced'
				ELSE coalesce(${sql.raw(stgRiJadwal.statusPeta.name)}, 'new')
			END`
		})
		.where(and(eq(stgRiJadwal.tahun, tahun), isNotNull(stgRiJadwal.rawJsonPeta)))
		.run();

	sendProcess.success('Berhasil compare jadwal peta', 'compareJadwalPeta');
	return { rowsAffected: res.rowsAffected };
};

export type SyncJadwalPetaParams = CommonSyncParams;

export const syncJadwalPeta = async (params: SyncJadwalPetaParams) => {
	sendProcess.start(params, 'syncJadwalPeta');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [
		eq(stgRiJadwal.tahun, tahun),
		isNotNull(stgRiJadwal.idJadwalPeta),
		isNotNull(stgRiJadwal.rawJsonPeta)
	];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiJadwal.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiJadwal.statusPeta, statusFilter);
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
			const doc: JadwalAnggranSipd | null = item.rawJson ? JSON.parse(item.rawJson) : null;
			const docPeta: JadwalPergeseranDpa = JSON.parse(item.rawJsonPeta || '{}');
			const idJadwal = item.idJadwal || Number(docPeta.id_jadwal_sipd) || Number(docPeta.id_jadwal);
			const id = uuidV7FromNumberId(idJadwal);
			const tahapId = uuidV7FromNumberId(doc?.id_tahap || Number(docPeta.id_tahap_sipd) || 1);

			return {
				id,
				tahun: doc?.tahun || item.tahun,
				geserKhusus: doc?.geser_khusus ?? 0,
				isPerubahan: doc?.is_perubahan ?? 0,
				namaSubTahap: doc?.nama_sub_tahap || item.nama,
				namaTahap: doc?.nama_tahap?.trim() || docPeta.tahapan?.trim() || null,
				sipdId: idJadwal,
				tahapId,
				waktuMulai: doc?.waktu_mulai ? `${doc.waktu_mulai}+8` : new Date().toISOString(),
				waktuSelesai: doc?.waktu_selesai ? `${doc.waktu_selesai}+8` : new Date().toISOString(),
				isSipd: 1,
				status: (doc?.is_locked ?? docPeta.is_locked) ? STATUS.LOCKED : STATUS.ACTIVE,
				sipdJadwalPenatausahaanId: item.idJadwalPeta ?? undefined,
				sipdJadwalPenatausahaan: item.namaJadwalPeta ?? undefined
			};
		});

		const validData = SyncJadwalSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncJadwal', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiJadwal)
			.set({
				syncedHashPeta: sql`hex(sha3(${sql.raw(stgRiJadwal.rawJsonPeta.name)}, 256))`,
				statusPeta: 'synced'
			})
			.where(and(gt(stgRiJadwal.id, lastId), lte(stgRiJadwal.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncJadwalPeta', count, total);
	}

	sendProcess.success('Berhasil sync jadwal peta', 'syncJadwalPeta');
	return { rowsAffected: count };
};
