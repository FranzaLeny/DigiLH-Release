import { apiFetch } from '@electron/fetchers/api';
import {
	generateIdDaerah,
	generateIdDaerahKabKota,
	generateRkaSubGiatId
} from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatLokasiSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import {
	stgRiJadwal,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatLokasi
} from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatLokasiParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
}

export const scrapeRkaSubGiatLokasi = async (
	params: ScrapeRkaSubGiatLokasiParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam, idSubGiat } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatLokasi');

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
	const listLokasiDaerah = await sipdRiFetch.post({ route: 'listLokasiByDaerah', tahun, id_daerah });

	const daerah = listLokasiDaerah?.data?.data;
	const daerahMap = new Map<number, { id_daerah?: number; nama_daerah?: string }>();
	if (Array.isArray(daerah)) {
		for (const d of daerah) {
			if (d?.id_daerah) {
				daerahMap.set(d.id_daerah, d);
			}
		}
	}

	const res = await sipdRiFetch.post({
		route: 'listLokasiBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const items = res.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Lokasi dari API SIPD-RI');
	}
	const listIdKabKota = new Map<string, number>();
	const listIdKecamatan = new Map<string, number>();
	// const listIdDesaKelurahan = new Map<string, number>();

	// Filter data hanya yang id_sub_bl dalam data stgRiRkaSubGiatAktif
	const filteredItems = items.filter((item) => activeSubGiatMap.has(item.id_sub_bl));

	if (filteredItems.length === 0) {
		throw new Error('Tidak ada data Lokasi yang cocok dengan Sub Kegiatan Aktif');
	}
	filteredItems.forEach((item) => {
		const keyKabKota = `${item.id_kab_kota}`;
		const keyCamat = `${item.id_camat}${item.id_kab_kota}`;
		// const keyLurah = `${item.id_lurah}${item.id_camat}${item.id_kab_kota}`;
		const kab = listIdKabKota.get(keyKabKota);
		const camat = listIdKecamatan.get(keyCamat);
		if (!kab && item.id_kab_kota) {
			listIdKabKota.set(keyKabKota, item.id_kab_kota);
		}
		if (!camat && item.id_camat) {
			listIdKecamatan.set(keyCamat, item.id_camat);
		}
	});
	// const mapKabKota = new Map<string, string>();
	const mapCamat = new Map<string, string>();
	const mapLurah = new Map<string, string>();
	// fetch list nama kab kota,camat,lurah
	if (listIdKabKota.size > 0) {
		for await (const [, value] of listIdKabKota) {
			const listKecamatanByKabKota = await sipdRiFetch.post({
				route: 'listKecamatanByKabKota',
				id_kab_kota: value,
				tahun: tahun
			});
			listKecamatanByKabKota?.data?.forEach((item) => {
				mapCamat.set(`${item.id_camat}${item.id_kab_kota}`, item.camat_teks);
			});
		}
	}
	if (listIdKecamatan.size > 0) {
		for (const [, value] of listIdKecamatan) {
			const listDesaKelurahanByKecamatan = await sipdRiFetch.post({
				route: 'listDesaKelurahanByKecamatan',
				id_camat: value,
				tahun: tahun
			});
			listDesaKelurahanByKecamatan?.data?.forEach((item) => {
				mapLurah.set(`${item.id_lurah}${item.id_camat}${item.id_kab_kota}`, item.lurah_teks);
			});
		}
	}
	await db.transaction(async (tx) => {
		for (let i = 0; i < filteredItems.length; i += batchSize) {
			sendProcess.progress(
				'scrapeRkaSubGiatLokasi',
				Math.min(i + batchSize, filteredItems.length),
				filteredItems.length
			);
			const chunk = filteredItems.slice(i, i + batchSize).map((item) => {
				const activeSubGiat = activeSubGiatMap.get(item.id_sub_bl)!;
				const kab = daerahMap.get(item.id_kab_kota);
				const camat = mapCamat.get(`${item.id_camat}${item.id_kab_kota}`);
				const lurah = mapLurah.get(`${item.id_lurah}${item.id_camat}${item.id_kab_kota}`);
				return {
					idJadwal: activeSubGiat.idJadwal,
					idBidur: activeSubGiat.idBidur,
					idSkpd: activeSubGiat.idSkpd,
					idSubSkpd: activeSubGiat.idSubSkpd,
					idSubGiat: activeSubGiat.idSubGiat,
					idSubBl: item.id_sub_bl || activeSubGiat.idSubBl,
					idDetilLokasi: item.id_detil_lokasi,
					idKabKota: item.id_kab_kota || 0,
					idCamat: item.id_camat || 0,
					idLurah: item.id_lurah || 0,
					namaKabKota: kab?.nama_daerah || '',
					namaCamat: camat || null,
					namaLurah: lurah || null,
					status: 'new',
					rawJson: JSON.stringify(item)
				};
			});
			await tx
				.insert(stgRiRkaSubGiatLokasi)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiatLokasi.idBidur,
						stgRiRkaSubGiatLokasi.idSkpd,
						stgRiRkaSubGiatLokasi.idSubSkpd,
						stgRiRkaSubGiatLokasi.idJadwal,
						stgRiRkaSubGiatLokasi.idSubGiat,
						stgRiRkaSubGiatLokasi.idDetilLokasi
					],
					set: {
						idKabKota: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.idKabKota.name)}`,
						idCamat: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.idCamat.name)}`,
						idLurah: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.idLurah.name)}`,
						namaKabKota: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.namaKabKota.name)}`,
						namaCamat: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.namaCamat.name)}`,
						namaLurah: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.namaLurah.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatLokasi.fetchedAt.name)}`,
						status: 'updated'
					}
				})
				.run();
		}
	});

	daerahMap.clear();
	activeSubGiatMap.clear();
	mapCamat.clear();
	mapLurah.clear();
	listIdKabKota.clear();
	listIdKecamatan.clear();

	sendProcess.success(filteredItems.length, 'scrapeRkaSubGiatLokasi');
	return { count: filteredItems.length };
};

export type SyncRkaSubGiatLokasiParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatLokasi = async (params: SyncRkaSubGiatLokasiParams) => {
	sendProcess.start(params, 'syncRkaSubGiatLokasi');
	const { idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size, id_prop } = getAppConfig();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatLokasi.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatLokasi.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatLokasi.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatLokasi.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatLokasi.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatLokasi)
		.where(baseCondition.length > 0 ? and(...baseCondition) : undefined);
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatLokasi.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatLokasi)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatLokasi.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatLokasiSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const rkaSubGiatId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat }
			);
			const id = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: item.idDetilLokasi }
			);
			const kabKotaId = item.idKabKota ? generateIdDaerahKabKota(item.idKabKota) : null;
			const camatId = item.idCamat ? generateIdDaerah(id_prop, item.idKabKota, item.idCamat) : null;
			const lurahId = item.idLurah
				? generateIdDaerah(id_prop, item.idKabKota, item.idCamat, item.idLurah)
				: null;
			return {
				id,
				rkaSubGiatId,
				namaKabKota: item.namaKabKota?.trim() || null,
				namaCamat: item.namaCamat?.trim() || null,
				namaLurah: item.namaLurah?.trim() || null,
				kabKotaId: kabKotaId,
				camatId: camatId,
				lurahId: lurahId,
				sipdId: item.idDetilLokasi ?? null,
				sipdKabKotaId: item.idKabKota ?? null,
				sipdCamatId: item.idCamat ?? null,
				sipdLurahId: doc.id_lurah ?? null
			};
		});

		const validData = SyncRkaSubGiatLokasiSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiatLokasi', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatLokasi)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatLokasi.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatLokasi.id, lastId), lte(stgRiRkaSubGiatLokasi.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatLokasi', count, total);
	}

	sendProcess.success('Berhasil sync RKA Sub Kegiatan Lokasi', 'syncRkaSubGiatLokasi');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatLokasiParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatLokasi = async (params: CompareRkaSubGiatLokasiParams) => {
	sendProcess.start(params, 'compareRkaSubGiatLokasi');
	const { idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatLokasi.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatLokasi.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaSubGiatLokasi.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaSubGiatLokasi).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatLokasi.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatLokasi.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatLokasi.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatLokasi.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatLokasi.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatLokasi.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatLokasi.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatLokasi.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Lokasi', 'compareRkaSubGiatLokasi');
	return { rowsAffected: res.rowsAffected };
};
