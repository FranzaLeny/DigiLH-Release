import { getAppConfig } from '@shared/utils/app-config';
import { eq, sql } from 'drizzle-orm';

import { db } from '../../db/connection';
import { stgRiUrusan } from '../../db/schema/staging-ri';
import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';

export interface ScrapeUrusanParams {
	tahun: number;
}

export const scrapeUrusan = async (params: ScrapeUrusanParams): Promise<{ count: number }> => {
	const { tahun } = params;
	const { id_daerah: idDaerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeUrusan');

	const res = await sipdRiFetch.post({
		route: 'listUrusan',
		tahun,
		id_daerah: idDaerah,
		length: 1000,
		start: 0
	});

	const items = res?.data?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Urusan yang didapat.');
	}

	const insertValues = items.map((item) => {
		return {
			tahun,
			idUrusan: Number(item.id_urusan),
			kode: item.kode_urusan || '',
			nama: item.nama_urusan || '',
			status: 'new',
			rawJson: JSON.stringify(item)
		};
	});

	await db.transaction(async (tx) => {
		for (let i = 0; i < insertValues.length; i += batchSize) {
			sendProcess.progress(
				'scrapeUrusan',
				Math.min(i + batchSize, insertValues.length),
				insertValues.length
			);
			const chunk = insertValues.slice(i, i + batchSize);
			await tx
				.insert(stgRiUrusan)
				.values(chunk)
				.onConflictDoUpdate({
					target: stgRiUrusan.idUrusan,
					set: {
						tahun: sql`excluded.${sql.raw(stgRiUrusan.tahun.name)}`,
						kode: sql`excluded.${sql.raw(stgRiUrusan.kode.name)}`,
						nama: sql`excluded.${sql.raw(stgRiUrusan.nama.name)}`,
						status: 'updated',
						rawJson: sql`excluded.${sql.raw(stgRiUrusan.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiUrusan.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeUrusan');
	return { count: items.length };
};

export const getMapUrusan = async (
	tahun: number
): Promise<Map<number, { kode: string; nama: string }>> => {
	const rows = await db
		.select({ idUrusan: stgRiUrusan.idUrusan, kode: stgRiUrusan.kode, nama: stgRiUrusan.nama })
		.from(stgRiUrusan)
		.where(eq(stgRiUrusan.tahun, tahun))
		.all();

	const map = new Map<number, { kode: string; nama: string }>();
	for (const row of rows) {
		map.set(row.idUrusan, { kode: row.kode, nama: row.nama });
	}
	return map;
};

export const getUrusanList = async (params: { tahun?: number }) => {
	const tahun = params.tahun || new Date().getFullYear();
	return db
		.select({
			id: stgRiUrusan.id,
			idUrusan: stgRiUrusan.idUrusan,
			kode: stgRiUrusan.kode,
			nama: stgRiUrusan.nama,
			status: stgRiUrusan.status
		})
		.from(stgRiUrusan)
		.where(eq(stgRiUrusan.tahun, tahun))
		.orderBy(stgRiUrusan.kode)
		.all();
};

export const compareUrusan = async (params: { tahun?: number } = {}) => {
	sendProcess.start(params, 'compareUrusan');
	const res = await db
		.update(stgRiUrusan)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiUrusan.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiUrusan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiUrusan.syncedHash.name)} != hex(sha3(${sql.raw(stgRiUrusan.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiUrusan.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiUrusan.syncedHash.name)} = hex(sha3(${sql.raw(stgRiUrusan.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiUrusan.status.name)}
			END`
		})
		.run();
	sendProcess.success('Berhasil compare urusan', 'compareUrusan');
	return { rowsAffected: res.rowsAffected };
};
