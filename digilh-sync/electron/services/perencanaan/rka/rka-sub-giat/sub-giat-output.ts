import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatOutputSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatOutput
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatOutputParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatOutput = async (
	params: ScrapeRkaSubGiatOutputParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatOutput');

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
	const activeSubGiatsConditions: SQL[] = [
		eq(stgRiRkaSubGiatAktif.tahun, tahun),
		eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal)
	];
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
		route: 'listOutputBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Output dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Output yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatOutput',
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
					idOutputBl: item.id_output_bl,
					tolakUkur: item.tolak_ukur || '',
					target: item.target || '',
					satuan: item.satuan || '',
					targetTeks: item.target_teks || '',
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatOutput)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatOutput.idBidur,
						stgRiRkaSubGiatOutput.idSkpd,
						stgRiRkaSubGiatOutput.idSubSkpd,
						stgRiRkaSubGiatOutput.idJadwal,
						stgRiRkaSubGiatOutput.idSubGiat,
						stgRiRkaSubGiatOutput.idOutputBl
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.idSubBl.name)}`,
						tolakUkur: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.tolakUkur.name)}`,
						target: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.target.name)}`,
						satuan: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.satuan.name)}`,
						targetTeks: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.targetTeks.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatOutput.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatOutput');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatOutputParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatOutput = async (params: SyncRkaSubGiatOutputParams) => {
	sendProcess.start(params, 'syncRkaSubGiatOutput');
	const { idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatOutput.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatOutput.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatOutput.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatOutput.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatOutput.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatOutput)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatOutput.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatOutput)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatOutput.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatOutputSchema>[] = data.map((item) => {
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat }
			);
			const id = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: item.idOutputBl }
			);

			return {
				id,
				rkaSubGiatId,
				tolakUkur: item.tolakUkur?.trim() || null,
				target: item.target?.trim() || null,
				satuan: item.satuan?.trim() || null,
				targetTeks: item.targetTeks?.trim() || null,
				sipdId: item.idOutputBl
			};
		});

		const validData = SyncRkaSubGiatOutputSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatOutput', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatOutput)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatOutput.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatOutput.id, lastId), lte(stgRiRkaSubGiatOutput.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatOutput', count, total);
	}

	sendProcess.success('Berhasil sync RKA Sub Kegiatan Output', 'syncRkaSubGiatOutput');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatOutputParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatOutput = async (params: CompareRkaSubGiatOutputParams) => {
	sendProcess.start(params, 'compareRkaSubGiatOutput');
	const { idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatOutput.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatOutput.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatOutput.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatOutput).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatOutput.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatOutput.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatOutput.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatOutput.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatOutput.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatOutput.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatOutput.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatOutput.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Output', 'compareRkaSubGiatOutput');
	return { rowsAffected: res.rowsAffected };
};
