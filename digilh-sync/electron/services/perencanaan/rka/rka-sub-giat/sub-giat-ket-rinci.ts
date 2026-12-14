import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatAktifId, generateRkaSubGiatItemId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatRinciKetSchema } from '@electron/validator/perencanaan/rka-sub-giat-rinci-ket';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatKetRinci
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatKetRinciParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatKetRinci = async (
	params: ScrapeRkaSubGiatKetRinciParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatKetRinci');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = activeJadwal.idJadwal;
	if (idJadwalParam && idJadwalParam !== idJadwal) {
		throw new Error(
			`Jadwal yang dipilih (${idJadwalParam}) tidak aktif di SIPD-RI ${activeJadwal.nama} (id:${idJadwal})`
		);
	}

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
		route: 'listKetRinciBlSubGiatByTahunDaerah',
		tahun,
		id_daerah
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Keterangan Rinci dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Keterangan Rinci yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatKetRinci',
				Math.min(i + batchSize, filteredItems.length),
				filteredItems.length
			);
			const chunk = filteredItems.slice(i, i + batchSize).map((item) => {
				const activeSubGiat = activeSubGiatMap.get(item.id_sub_bl)!;
				return {
					idBidur: activeSubGiat.idBidur,
					idSkpd: activeSubGiat.idSkpd,
					idSubSkpd: activeSubGiat.idSubSkpd,
					idSubGiat: activeSubGiat.idSubGiat,
					idSubBl: item.id_sub_bl || activeSubGiat.idSubBl,
					idKetSubBl: item.id_ket_sub_bl,
					ketBlTeks: item.ket_bl_teks || '',
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatKetRinci)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatKetRinci.idBidur,
						stgRiRkaSubGiatKetRinci.idSkpd,
						stgRiRkaSubGiatKetRinci.idSubSkpd,
						stgRiRkaSubGiatKetRinci.idSubGiat,
						stgRiRkaSubGiatKetRinci.idKetSubBl
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatKetRinci.idSubBl.name)}`,
						ketBlTeks: sql`excluded.${sql.raw(stgRiRkaSubGiatKetRinci.ketBlTeks.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatKetRinci.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatKetRinci.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatKetRinci');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatKetRinciParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatKetRinci = async (params: SyncRkaSubGiatKetRinciParams) => {
	sendProcess.start(params, 'syncRkaSubGiatKetRinci');
	const { tahun: tahunParam, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatKetRinci.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatKetRinci.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatKetRinci.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatKetRinci.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatKetRinci)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatKetRinci.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatKetRinci)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatKetRinci.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatRinciKetSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaSubGiatAktifId = generateRkaSubGiatAktifId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, tahun }
			);
			const id = generateRkaSubGiatItemId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, id: item.idKetSubBl }
			);

			return {
				id,
				nama: doc.ket_bl_teks?.trim() || item.ketBlTeks?.trim() || '-',
				rkaSubGiatAktifId,
				sipdKetSubBlId: item.idKetSubBl,
				sipdId: doc.id_ket_sub_bl
			};
		});

		const validData = SyncRkaSubGiatRinciKetSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatRinciKet', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatKetRinci)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatKetRinci.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatKetRinci.id, lastId), lte(stgRiRkaSubGiatKetRinci.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatKetRinci', count, total);
	}

	sendProcess.success(
		'Berhasil sync RKA Sub Kegiatan Keterangan Rinci (Ket Rinci)',
		'syncRkaSubGiatKetRinci'
	);
	return { rowsAffected: count };
};

export type CompareRkaSubGiatKetRinciParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatKetRinci = async (params: CompareRkaSubGiatKetRinciParams) => {
	sendProcess.start(params, 'compareRkaSubGiatKetRinci');
	const { idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatKetRinci.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatKetRinci.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatKetRinci).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatKetRinci.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatKetRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatKetRinci.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatKetRinci.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatKetRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatKetRinci.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatKetRinci.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatKetRinci.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success(
		'Berhasil compare RKA Sub Kegiatan Keterangan Rinci',
		'compareRkaSubGiatKetRinci'
	);
	return { rowsAffected: res.rowsAffected };
};
