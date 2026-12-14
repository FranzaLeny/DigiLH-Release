import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatId, uuidV7FromNumberId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatDanaSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatDana
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatDanaParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatDana = async (
	params: ScrapeRkaSubGiatDanaParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatDana');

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
		route: 'listDanaBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Dana dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Dana yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatDana',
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
					idDanaSubBl: item.id_dana_sub_bl,
					idDana: item.id_dana,
					pagu: item.pagu_dana || 0,
					nama: item.nama_dana || '',
					kode: item.kode_dana || '',
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatDana)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatDana.idJadwal,
						stgRiRkaSubGiatDana.idSubBl,
						stgRiRkaSubGiatDana.idDana
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.idSubBl.name)}`,
						idDanaSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.idDanaSubBl.name)}`,
						pagu: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.pagu.name)}`,
						nama: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.nama.name)}`,
						kode: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.kode.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatDana.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatDana');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatDanaParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatDana = async (params: SyncRkaSubGiatDanaParams) => {
	sendProcess.start(params, 'syncRkaSubGiatDana');
	const { idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatDana.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatDana.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatDana.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatDana.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatDana.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatDana)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatDana.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatDana)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatDana.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatDanaSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat }
			);
			const id = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: item.idDana }
			);
			const sumberDanaId = uuidV7FromNumberId(item.idDana);
			return {
				id,
				pagu: Number(item.pagu || doc.pagu_dana || 0),
				nama: item.nama || doc.nama_dana || '',
				kode: item.kode || doc.kode_dana || '',
				rkaSubGiatId,
				sumberDanaId,
				sipdId: item.idDanaSubBl,
				sipdSumberDanaId: item.idDana
			};
		});

		const validData = SyncRkaSubGiatDanaSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatDana', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatDana)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatDana.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatDana.id, lastId), lte(stgRiRkaSubGiatDana.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatDana', count, total);
	}

	sendProcess.success('Berhasil sync RKA Sub Kegiatan Dana', 'syncRkaSubGiatDana');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatDanaParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatDana = async (params: CompareRkaSubGiatDanaParams) => {
	sendProcess.start(params, 'compareRkaSubGiatDana');
	const { idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatDana.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatDana.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatDana.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatDana).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatDana.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatDana.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatDana.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatDana.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatDana.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatDana.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatDana.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatDana.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Dana', 'compareRkaSubGiatDana');
	return { rowsAffected: res.rowsAffected };
};
