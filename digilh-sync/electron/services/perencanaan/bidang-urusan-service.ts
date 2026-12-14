import { uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';

import { db } from '../../db/connection';
import { stgRiBidangUrusan } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeBidangUrusanParams {
	tahun: number;
}

export const scrapeBidangUrusan = async (
	params: ScrapeBidangUrusanParams
): Promise<{ count: number }> => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeBidangUrusan');

	const res = await sipdRiFetch.post({
		route: 'listBidangUrusan',
		tahun,
		id_daerah: idDaerah,
		length: 1000,
		start: 0
	});

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Bidang Urusan yang didapat.');
	}

	const insertValues = items.map((item) => ({
		tahun,
		idBidangUrusan: Number(item.id_bidang_urusan),
		kode: item.kode_bidang_urusan || '',
		nama: item.nama_bidang_urusan || '',
		status: 'new',
		rawJson: JSON.stringify(item)
	}));

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeBidangUrusan',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiBidangUrusan)
				.values(chunk)
				.onConflictDoUpdate({
					target: stgRiBidangUrusan.idBidangUrusan,
					set: {
						tahun: sql`excluded.${sql.raw(stgRiBidangUrusan.tahun.name)}`,
						kode: sql`excluded.${sql.raw(stgRiBidangUrusan.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiBidangUrusan.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiBidangUrusan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiBidangUrusan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeBidangUrusan');
	return { count: items.length };
};

export type SyncBidangUrusanParams = CommonSyncParams;

export const syncBidangUrusan = async (params: SyncBidangUrusanParams) => {
	sendProcess.start(params, 'syncBidangUrusan');
	const { tahun: tahunParam, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiBidangUrusan.tahun, tahun)];
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiBidangUrusan.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiBidangUrusan.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiBidangUrusan)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiBidangUrusan.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiBidangUrusan)
			.where(and(...condition))
			.orderBy(stgRiBidangUrusan.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		// Prepared (backend will be created later)
		const _payload = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const id = uuidV7FromNumberId(doc.id_bidang_urusan || item.idBidangUrusan);
			return {
				id,
				kodeBidur: doc.kode_bidang_urusan || item.kode,
				namaBidur: doc.nama_bidang_urusan || item.nama,
				sipdId: Number(doc.id_bidang_urusan || item.idBidangUrusan)
			};
		});

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiBidangUrusan)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiBidangUrusan.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiBidangUrusan.id, lastId), lte(stgRiBidangUrusan.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncBidangUrusan', count, total);
	}

	sendProcess.success('Berhasil sync Bidang Urusan (local staged)', 'syncBidangUrusan');
	return { rowsAffected: count };
};

export type CompareBidangUrusanParams = { tahun?: number };

export const compareBidangUrusan = async (params: CompareBidangUrusanParams) => {
	sendProcess.start(params, 'compareBidangUrusan');
	const res = await db
		.update(stgRiBidangUrusan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiBidangUrusan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiBidangUrusan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiBidangUrusan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiBidangUrusan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiBidangUrusan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiBidangUrusan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiBidangUrusan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiBidangUrusan.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare Bidang Urusan', 'compareBidangUrusan');
	return { rowsAffected: res.rowsAffected };
};
