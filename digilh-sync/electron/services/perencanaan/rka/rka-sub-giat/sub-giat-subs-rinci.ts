import { apiFetch } from '@electron/fetchers/api';
import { generateRkaSubGiatAktifId, generateRkaSubGiatItemId } from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatRinciKelSchema } from '@electron/validator/perencanaan/rka-sub-giat-rinci-kel';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatSubsRinci
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatSubsRinciParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatSubsRinci = async (
	params: ScrapeRkaSubGiatSubsRinciParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatSubsRinci');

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
		route: 'listSubsRinciBlSubGiatByTahunDaerah',
		tahun,
		id_daerah
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Sub Rinci dari API SIPD-RI');
	}

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Sub Rinci yang cocok dengan Sub Kegiatan Aktif');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatSubsRinci',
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
					idSubsSubBl: item.id_subs_sub_bl,
					subsBlTeks: item.subs_bl_teks || '',
					isPaket: item.is_paket || 0,
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatSubsRinci)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatSubsRinci.idBidur,
						stgRiRkaSubGiatSubsRinci.idSkpd,
						stgRiRkaSubGiatSubsRinci.idSubSkpd,
						stgRiRkaSubGiatSubsRinci.idSubGiat,
						stgRiRkaSubGiatSubsRinci.idSubsSubBl
					],
					set: {
						idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatSubsRinci.idSubBl.name)}`,
						subsBlTeks: sql`excluded.${sql.raw(stgRiRkaSubGiatSubsRinci.subsBlTeks.name)}`,
						isPaket: sql`excluded.${sql.raw(stgRiRkaSubGiatSubsRinci.isPaket.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatSubsRinci.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatSubsRinci.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatSubsRinci');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatSubsRinciParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatSubsRinci = async (params: SyncRkaSubGiatSubsRinciParams) => {
	sendProcess.start(params, 'syncRkaSubGiatSubsRinci');
	const { tahun: tahunParam, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatSubsRinci.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatSubsRinci.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatSubsRinci.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatSubsRinci.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatSubsRinci)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatSubsRinci.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatSubsRinci)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatSubsRinci.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatRinciKelSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaSubGiatAktifId = generateRkaSubGiatAktifId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, tahun }
			);
			const id = generateRkaSubGiatItemId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, id: item.idSubsSubBl }
			);

			return {
				id,
				nama: doc.subs_bl_teks?.trim() || item.subsBlTeks?.trim() || '-',
				isPaket: Number(doc.is_paket || item.isPaket || 0),
				namaJenisBarjas: doc.nama_jenis_barjas || null,
				namaMetodeBarjas: doc.nama_metode_barjas || null,
				rkaSubGiatAktifId,
				sipdId: Number(doc.id_subs_sub_bl || item.idSubsSubBl || item.id),
				sipdUnikId: doc.id_unik || null,
				sipdDanaId: doc.id_dana ? Number(doc.id_dana) : null,
				sipdJenisBarjasId: doc.id_jenis_barjas ? Number(doc.id_jenis_barjas) : null,
				sipdMetodeBarjasId: doc.id_metode_barjas ? Number(doc.id_metode_barjas) : null
			};
		});

		const validData = SyncRkaSubGiatRinciKelSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatRinciKel', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatSubsRinci)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatSubsRinci.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatSubsRinci.id, lastId), lte(stgRiRkaSubGiatSubsRinci.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatSubsRinci', count, total);
	}

	sendProcess.success(
		'Berhasil sync RKA Sub Kegiatan Kelompok Rinci (Subs Rinci)',
		'syncRkaSubGiatSubsRinci'
	);
	return { rowsAffected: count };
};

export type CompareRkaSubGiatSubsRinciParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatSubsRinci = async (params: CompareRkaSubGiatSubsRinciParams) => {
	sendProcess.start(params, 'compareRkaSubGiatSubsRinci');
	const { idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatSubsRinci.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatSubsRinci.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatSubsRinci).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatSubsRinci.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatSubsRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatSubsRinci.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatSubsRinci.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatSubsRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatSubsRinci.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatSubsRinci.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatSubsRinci.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success(
		'Berhasil compare RKA Sub Kegiatan Kelompok Rinci',
		'compareRkaSubGiatSubsRinci'
	);
	return { rowsAffected: res.rowsAffected };
};
