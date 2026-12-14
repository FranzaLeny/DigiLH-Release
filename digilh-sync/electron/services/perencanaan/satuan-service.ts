import { apiFetch } from '@electron/fetchers/api';
import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncSatuanSchema } from '@electron/validator/perencanaan/satuan';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../db/connection';
import { stgRiSatuan } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeSatuanParams {
	tahun: number;
}

export const scrapeSatuan = async (params: ScrapeSatuanParams) => {
	const { tahun } = params;
	sendProcess.start(params, 'scrapeSatuan');

	const { batch_size: batchSize } = getAppConfig();
	const res = await sipdRiFetch.post({ route: 'listSatuan', tahun, length: 10000 });

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Master Satuan yang didapat.');
	}

	const insertValues = items.map((item) => ({
		tahun,
		idSatuan: item.id_satuan || 0,
		nama: item.nama_satuan || '',
		status: 'new',
		rawJson: JSON.stringify(item)
	}));

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeSatuan',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiSatuan)
				.values(chunk)
				.onConflictDoUpdate({
					target: stgRiSatuan.idSatuan,
					set: {
						tahun: sql`excluded.${sql.raw(stgRiSatuan.tahun.name)}`,
						nama: sql`excluded.${sql.raw(stgRiSatuan.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiSatuan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiSatuan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeSatuan');
	return { count: items.length };
};

export type SyncSatuanParams = CommonSyncParams;

export const syncSatuan = async (params: SyncSatuanParams) => {
	sendProcess.start(params, 'syncSatuan');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiSatuan.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiSatuan.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiSatuan.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiSatuan)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiSatuan.id, lastId)];

		const data = await db
			.select()
			.from(stgRiSatuan)
			.where(and(...condition))
			.orderBy(stgRiSatuan.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncSatuanSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_satuan || item.idSatuan);
			return {
				id,
				namaSatuan: doc.nama_satuan || item.nama || '',
				sipdId: Number(doc.id_satuan || item.idSatuan),
				status: 1
			};
		});

		const validData = SyncSatuanSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncSatuan', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiSatuan)
			.set({ syncedHash: sql`hex(sha3(${sql.raw(stgRiSatuan.rawJson.name)}, 256))`, status: 'synced' })
			.where(and(gt(stgRiSatuan.id, lastId), lte(stgRiSatuan.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncSatuan', count, total);
	}

	sendProcess.success('Berhasil sync satuan', 'syncSatuan');
	return { rowsAffected: count };
};

export type CompareSatuanParams = { tahun?: number };

export const compareSatuan = async (params: CompareSatuanParams) => {
	sendProcess.start(params, 'compareSatuan');
	const res = await db
		.update(stgRiSatuan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiSatuan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiSatuan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSatuan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiSatuan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiSatuan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiSatuan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiSatuan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiSatuan.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare satuan', 'compareSatuan');
	return { rowsAffected: res.rowsAffected };
};
