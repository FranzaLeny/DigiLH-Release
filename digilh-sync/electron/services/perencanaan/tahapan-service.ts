import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncTahapanSchema } from '@electron/validator/perencanaan/tahapan';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../db/connection';
import { stgRiTahapan } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeTahapanParams {
	tahun: number;
}

export const scrapeTahapan = async (params: ScrapeTahapanParams) => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeTahapan');

	const res = await sipdRiFetch.post({
		route: 'listTahapan',
		tahun,
		id_daerah: idDaerah,
		length: 1000,
		start: 0
	});

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Tahapan yang didapat.');
	}

	const insertValues = items.map((item) => ({
		tahun,
		idTahap: Number(item.id_tahap),
		nama: item.nama_tahap || '',
		status: 'new',
		rawJson: JSON.stringify(item)
	}));

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeTahapan',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiTahapan)
				.values(chunk)
				.onConflictDoUpdate({
					target: stgRiTahapan.idTahap,
					set: {
						tahun: sql`excluded.${sql.raw(stgRiTahapan.tahun.name)}`,
						nama: sql`excluded.${sql.raw(stgRiTahapan.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiTahapan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiTahapan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeTahapan');
	return { count: items.length };
};

export type SyncTahapanParams = CommonSyncParams;

export const syncTahapan = async (params: SyncTahapanParams) => {
	sendProcess.start(params, 'syncTahapan');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiTahapan.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiTahapan.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiTahapan.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiTahapan)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiTahapan.id, lastId)];

		const data = await db
			.select()
			.from(stgRiTahapan)
			.where(and(...condition))
			.orderBy(stgRiTahapan.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncTahapanSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_tahap || item.idTahap);
			return {
				id,
				namaTahap: doc.nama_tahap || item.nama || '',
				statusTahap: doc.status_tahap || null,
				tipeTahap: doc.tipe_tahap || null,
				status: 1
			};
		});

		const validData = SyncTahapanSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncTahapan', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiTahapan)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiTahapan.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiTahapan.id, lastId), lte(stgRiTahapan.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncTahapan', count, total);
	}

	sendProcess.success('Berhasil sync tahapan', 'syncTahapan');
	return { rowsAffected: count };
};

export type CompareTahapanParams = { tahun?: number };

export const compareTahapan = async (params: CompareTahapanParams) => {
	sendProcess.start(params, 'compareTahapan');
	const res = await db
		.update(stgRiTahapan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiTahapan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiTahapan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiTahapan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiTahapan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiTahapan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiTahapan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiTahapan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiTahapan.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare tahapan', 'compareTahapan');
	return { rowsAffected: res.rowsAffected };
};
