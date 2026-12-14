import { db } from '@electron/db/connection';
import { stgPetaSkpd } from '@electron/db/schema';
import { apiFetch } from '@electron/fetchers/api';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncSkpdSchema } from '@electron/validator/perencanaan';
import { STATUS } from '@shared/status';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import { getAppConfig } from '@shared/utils/app-config';
import { DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT } from '@shared/utils/pagination-constants';
import { and, desc, eq, gt, inArray, lt, lte, type SQL, sql } from 'drizzle-orm';
import type * as z from 'zod';

export type ScrapeSkpdPetaParams = { tahun: number };

export const scrapeSkpdPeta = async (
	params: ScrapeSkpdPetaParams
): Promise<{ success: boolean; count: number }> => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeSkpdPeta');

	try {
		const res = await sipdPetaFetch.get({ route: 'listSkpd', tahun, id_daerah: idDaerah });

		const items = Array.isArray(res) ? res : [];
		if (items.length === 0) {
			sendProcess.info('Tidak ada data SKPD Peta yang didapat.', 'scrapeSkpdPeta');
			return { success: true, count: 0 };
		}

		const insertValues = items.map((item) => ({
			tahun,
			idSkpd: String(item.id_skpd),
			kode: item.kode_skpd || '',
			nama: item.nama_skpd || '',
			status: 'new',
			rawJson: JSON.stringify(item)
		}));

		await db.transaction(async (tx) => {
			for (let i = 0; i < insertValues.length; i += batchSize) {
				sendProcess.progress(
					'scrapeSkpdPeta',
					Math.min(i + batchSize, insertValues.length),
					insertValues.length
				);
				const chunk = insertValues.slice(i, i + batchSize);
				await tx
					.insert(stgPetaSkpd)
					.values(chunk)
					.onConflictDoUpdate({
						target: [stgPetaSkpd.idSkpd],
						set: {
							tahun: sql`excluded.${sql.raw(stgPetaSkpd.tahun.name)}`,
							kode: sql`excluded.${sql.raw(stgPetaSkpd.kode.name)}`,
							nama: sql`excluded.${sql.raw(stgPetaSkpd.nama.name)}`,
							status: sql`excluded.${sql.raw(stgPetaSkpd.status.name)}`,
							rawJson: sql`excluded.${sql.raw(stgPetaSkpd.rawJson.name)}`,
							fetchedAt: sql`excluded.${sql.raw(stgPetaSkpd.fetchedAt.name)}`
						}
					})
					.run();
			}
		});

		sendProcess.success(insertValues.length, 'scrapeSkpdPeta');
		return { success: true, count: insertValues.length };
	} catch (err: unknown) {
		sendProcess.error(err, 'scrapeSkpdPeta');
		return { success: false, count: 0 };
	}
};

export type PaginateStagedSkpdParams = PaginationParams & { tahun?: number };

export const paginateStagedSkpd = async (params: PaginateStagedSkpdParams = {}) => {
	try {
		const { limit, cursor, tahun = new Date().getFullYear() } = params;

		const conditions = [eq(stgPetaSkpd.tahun, tahun)];
		if (cursor !== null && cursor !== undefined) conditions.push(lt(stgPetaSkpd.id, Number(cursor)));

		const baseQuery = db
			.select({
				id: stgPetaSkpd.id,
				idSkpd: stgPetaSkpd.idSkpd,
				kode: stgPetaSkpd.kode,
				nama: sql<string>`${stgPetaSkpd.kode} || ' - ' || ${stgPetaSkpd.nama}`,
				status: stgPetaSkpd.status
			})
			.from(stgPetaSkpd)
			.where(and(...conditions))
			.orderBy(desc(stgPetaSkpd.id));

		const effectiveLimit = Math.min(limit || DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT);
		const rows = await baseQuery.limit(effectiveLimit + 1).all();

		const hasMore = rows.length > effectiveLimit;
		const items = hasMore ? rows.slice(0, effectiveLimit) : rows;

		const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;

		return { items, nextCursor, hasMore };
	} catch (err: unknown) {
		sendProcess.error(err, 'paginateStagedSkpd');
		return { items: [], nextCursor: null, hasMore: false };
	}
};

export type CompareSkpdPetaParams = { tahun?: number };

export const compareSkpdPeta = async (params: CompareSkpdPetaParams = {}) => {
	sendProcess.start(params, 'compareSkpdPeta');
	const { tahun = new Date().getFullYear() } = params;

	const res = await db
		.update(stgPetaSkpd)
		.set({
			status: sql`CASE 
				WHEN ${stgPetaSkpd.syncedHash} IS NULL THEN 'new'
				WHEN ${stgPetaSkpd.syncedHash} != hex(sha3(${sql.raw(stgPetaSkpd.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${stgPetaSkpd.syncedHash} = hex(sha3(${sql.raw(stgPetaSkpd.rawJson.name)}, 256)) THEN 'synced'
				ELSE coalesce(${stgPetaSkpd.status}, 'new')
			END`
		})
		.where(eq(stgPetaSkpd.tahun, tahun))
		.run();

	sendProcess.success('Berhasil compare SKPD Peta', 'compareSkpdPeta');
	return { rowsAffected: res.rowsAffected };
};

export type SyncSkpdPetaParams = CommonSyncParams;

export const syncSkpdPeta = async (params: SyncSkpdPetaParams) => {
	sendProcess.start(params, 'syncSkpdPeta');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size, id_daerah: idDaerahConfig } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgPetaSkpd.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgPetaSkpd.id, ids));
	}
	const statusCond = buildStatusCondition(stgPetaSkpd.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgPetaSkpd)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgPetaSkpd.id, lastId)];

		const data = await db
			.select()
			.from(stgPetaSkpd)
			.where(and(...condition))
			.orderBy(stgPetaSkpd.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncSkpdSchema>[] = data.map((item) => {
			const numId = Number(item.idSkpd) || item.id;
			return {
				id: uuidV7FromNumberId(numId),
				sipdId: numId,
				sipdDaerahId: idDaerahConfig,
				kode: item.kode,
				nama: item.nama?.replace(/\\r\\n/g, ''),
				status: STATUS.ACTIVE
			};
		});

		const validData = SyncSkpdSchema.array().parse(payload);
		const res = await apiFetch.sync({ route: 'syncSkpd', payload: validData });
		count += res.length;
		sendProcess.progress('syncSkpdPeta', count, total);

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgPetaSkpd)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgPetaSkpd.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgPetaSkpd.id, lastId), lte(stgPetaSkpd.id, maxId)));

		lastId = maxId;
	}

	sendProcess.success(`Berhasil sync ${count} data SKPD Peta`, 'syncSkpdPeta');
	return { rowsAffected: count };
};
