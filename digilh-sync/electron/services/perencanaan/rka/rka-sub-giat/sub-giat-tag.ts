import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatTagSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatTag
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatTagParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatTag = async (
	params: ScrapeRkaSubGiatTagParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatTag');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = idJadwalParam || activeJadwal.idJadwal;

	// Syarat 1: stgRiJadwal must exist
	const dbJadwal = await db
		.select()
		.from(stgRiJadwal)
		.where(eq(stgRiJadwal.idJadwal, idJadwal))
		.get();
	if (!dbJadwal) {
		throw new Error('Silakan sinkronkan jadwal terlebih dahulu.');
	}

	// Syarat 2: stgRiRkaSubGiatAktif must exist
	const activeSubGiatsConditions: SQL[] = [eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal)];
	if (idSkpdParam) {
		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpdParam));
	}
	if (idSubGiat) {
		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSubGiat, idSubGiat));
	}
	const activeSubGiats = await db
		.select()
		.from(stgRiRkaSubGiatAktif)
		.where(and(...activeSubGiatsConditions))
		.all();
	if (activeSubGiats.length === 0) {
		throw new Error('Silakan sinkronkan Sub Kegiatan Aktif terlebih dahulu.');
	}

	const activeSubGiatMap = new Map<number, (typeof activeSubGiats)[0]>();
	for (const sg of activeSubGiats) {
		activeSubGiatMap.set(sg.idSubBl, sg);
	}

	const res = await sipdRiFetch.post({
		route: 'listTagBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Tag dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Tag yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatTag',
				Math.min(i + batchSize, filteredItems.length),
				filteredItems.length
			);
			const chunk = filteredItems.slice(i, i + batchSize).map((item) => {
				const activeSubGiat = activeSubGiatMap.get(item.id_sub_bl)!;
				return {
					idJadwal: activeSubGiat.idJadwal,
					idBidur: activeSubGiat.idBidur,
					idSkpd: activeSubGiat.idSkpd,
					idSubSkpd: activeSubGiat.idSubSkpd,
					idSubGiat: activeSubGiat.idSubGiat,
					idSubBl: item.id_sub_bl || activeSubGiat.idSubBl,
					idLabelGiat: item.id_label_giat,
					namaLabelGiat: item.nama_label_giat || '',
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatTag)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatTag.idBidur,
						stgRiRkaSubGiatTag.idSkpd,
						stgRiRkaSubGiatTag.idSubSkpd,
						stgRiRkaSubGiatTag.idJadwal,
						stgRiRkaSubGiatTag.idSubGiat,
						stgRiRkaSubGiatTag.idLabelGiat
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatTag.idSubBl.name)}`,
						namaLabelGiat: sql`excluded.${sql.raw(stgRiRkaSubGiatTag.namaLabelGiat.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatTag.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatTag.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatTag');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatTagParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatTag = async (params: SyncRkaSubGiatTagParams) => {
	sendProcess.start(params, 'syncRkaSubGiatTag');
	const { idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatTag.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatTag.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatTag.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatTag.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatTag.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatTag)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatTag.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatTag)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatTag.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatTagSchema>[] = data.map((item) => {
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat }
			);
			const id = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: item.idLabelGiat }
			);

			return { id, rkaSubGiatId, tag: item.namaLabelGiat || null, sipdId: item.idLabelGiat };
		});

		const validData = SyncRkaSubGiatTagSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatTag', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatTag)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatTag.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatTag.id, lastId), lte(stgRiRkaSubGiatTag.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatTag', count, total);
	}

	sendProcess.success('Berhasil sync RKA Sub Kegiatan Tag', 'syncRkaSubGiatTag');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatTagParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatTag = async (params: CompareRkaSubGiatTagParams) => {
	sendProcess.start(params, 'compareRkaSubGiatTag');
	const { idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatTag.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatTag.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatTag.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatTag).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatTag.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatTag.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatTag.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatTag.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatTag.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatTag.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatTag.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatTag.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Tag', 'compareRkaSubGiatTag');
	return { rowsAffected: res.rowsAffected };
};
