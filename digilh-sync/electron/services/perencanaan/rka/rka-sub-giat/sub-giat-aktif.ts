import { apiFetch } from '@electron/fetchers/api';
import { sipdRiFetch } from '@electron/fetchers/sipd-ri';
import {
	generateIdDaerahKabKota,
	generateRkaGiatId,
	generateRkaSkpdId,
	generateRkaSubGiatAktifId,
	generateRkaSubGiatId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { sendProcess } from '@electron/utils/logger';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatSchema } from '@electron/validator/perencanaan/rka-sub-giat';
import type { PaginationParams } from '@shared/types/cursor-pagination';
import type { BlSubGiatByTahunDaerahSipd } from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/bl-sub-giat';
import type { BlSubGiatAktifSipd } from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/bl-sub-giat-aktif';
import { getAppConfig } from '@shared/utils/app-config';
import { DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT } from '@shared/utils/pagination-constants';
import { replaceKodeBidur } from '@shared/utils/perencanan';
import { and, desc, eq, gt, inArray, lt, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../../db/connection';
import { stgRiJadwal, stgRiRkaSkpd, stgRiRkaSubGiatAktif } from '../../../../db/schema/staging-ri';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatAktifParams {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
}

export const scrapeRkaSubGiatAktif = async (
	params: ScrapeRkaSubGiatAktifParams
): Promise<{ count: number }> => {
	const { tahun, idJadwal: idJadwalParam, idSkpd: idSkpdParam } = params;
	const { is_prop, id_daerah, conc_sipd_ri, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiatAktif');

	const activeJadwal = await getJadwalAktifSipd(tahun);

	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}

	const idJadwal = idJadwalParam || activeJadwal.idJadwal;

	// Syarat 1: Harus sudah ada record di data stgRiJadwal
	const dbJadwal = await db
		.select()
		.from(stgRiJadwal)
		.where(eq(stgRiJadwal.idJadwal, idJadwal))
		.get();
	if (!dbJadwal) {
		throw new Error('Silakan sinkronkan jadwal terlebih dahulu.');
	}

	// Syarat 2: Harus sudah ada record di data stgRiRkaSkpd
	const skpdsConditions: SQL[] = [eq(stgRiRkaSkpd.idJadwal, idJadwal)];
	if (idSkpdParam) {
		skpdsConditions.push(eq(stgRiRkaSkpd.idSkpd, idSkpdParam));
	}
	const skpds = await db
		.select()
		.from(stgRiRkaSkpd)
		.where(and(...skpdsConditions))
		.all();

	if (skpds.length === 0) {
		throw new Error(
			'Harus sudah ada record di data stgRiRkaSkpd. Silakan sinkronkan SKPD terlebih dahulu.'
		);
	}
	const allSubGiat = await sipdRiFetch.post({
		route: 'listBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});

	const subGiatMap = new Map<number, (typeof allSubGiat.data)[number]>();
	if (Array.isArray(allSubGiat?.data)) {
		for (const d of allSubGiat.data) {
			if (d?.id_sub_bl) {
				subGiatMap.set(d.id_sub_bl, d);
			}
		}
	}

	let totalSynced = 0;

	for (let i = 0; i < skpds.length; i += conc_sipd_ri) {
		sendProcess.progress(
			'scrapeRkaSubGiatAktif',
			Math.min(i + conc_sipd_ri, skpds.length),
			skpds.length
		);
		const batch = skpds.slice(i, i + conc_sipd_ri);

		await Promise.all(
			batch.map(async (skpd) => {
				try {
					const res = await sipdRiFetch.post({
						route: 'listBlSubGiatByTahunDaerahUnit',
						tahun,
						id_daerah,
						id_unit: skpd.idSkpd,
						is_prop,
						is_anggaran: 1,
						id_jadwal: idJadwal
					});
					const items = res.data || [];

					const isDifferent = items.some((item) => item.pagu !== item.pagu_murni);
					const pagu = new Map<number, { pagu: number }>();
					if (idJadwal !== activeJadwal.id_jadwal && isDifferent) {
						const res = await sipdRiFetch.post({
							route: 'laporanRkaRekapBelanja',
							tahun,
							id_daerah,
							is_anggaran: 1,
							id_jadwal: idJadwal,
							id_skpd: skpd.idSkpd
						});
						res.data?.forEach((d) => {
							pagu.set(d.id_sub_bl, { pagu: d.total || 0 });
						});
					}

					if (items.length === 0) return;

					const idTahap = res.id_tahap || 0;

					await db.transaction(async (tx) => {
						for (let j = 0; j < items.length; j += batchSize) {
							const chunk = items.slice(j, j + batchSize).map((item) => {
								const existing = subGiatMap.get(item.id_sub_bl);
								const paguValue = pagu.get(item.id_sub_bl);
								const rawData = { ...existing, ...item, ...paguValue };
								return {
									idJadwalMurni: activeJadwal?.id_jadwal_murni ?? null,
									idSkpd: item.id_skpd,
									idBidur: item.id_bidang_urusan,
									idSubSkpd: item.id_sub_skpd,
									idSubGiat: item.id_sub_giat,
									idGiat: item.id_giat,
									tahun,
									idSubBl: item.id_sub_bl || 0,
									idJadwal,
									idTahap,
									kode: replaceKodeBidur(item.kode_sub_giat, item.kode_bidang_urusan),
									status: 'new',
									nama: item.nama_sub_giat || '',
									namaSkpd: item.nama_skpd,
									namaSubSkpd: item.nama_sub_skpd || '',
									pagu: rawData.pagu,
									paguMurni: item.pagu_murni || 0,
									rawJson: JSON.stringify(rawData)
								};
							});
							await tx
								.insert(stgRiRkaSubGiatAktif)
								.values(chunk)
								.onConflictDoUpdate({
									target: [
										stgRiRkaSubGiatAktif.idBidur,
										stgRiRkaSubGiatAktif.idSkpd,
										stgRiRkaSubGiatAktif.idSubSkpd,
										stgRiRkaSubGiatAktif.idJadwal,
										stgRiRkaSubGiatAktif.idSubGiat
									],
									set: {
										idJadwalMurni: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.idJadwalMurni.name)}`,
										idSubBl: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.idSubBl.name)}`,
										idGiat: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.idGiat.name)}`,
										idTahap: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.idTahap.name)}`,
										tahun: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.tahun.name)}`,
										kode: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.kode.name)}`,
										nama: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.nama.name)}`,
										namaSkpd: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.namaSkpd.name)}`,
										namaSubSkpd: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.namaSubSkpd.name)}`,
										pagu: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.pagu.name)}`,
										paguMurni: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.paguMurni.name)}`,
										status: 'updated',
										rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.rawJson.name)}`,
										fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiatAktif.fetchedAt.name)}`
									}
								})
								.run();
						}
					});

					totalSynced += items.length;
				} catch (err) {
					sendProcess.error(err, 'scrapeRkaSubGiatAktif');
				}
			})
		);
	}

	subGiatMap.clear();
	sendProcess.success(totalSynced, 'scrapeRkaSubGiatAktif');
	return { count: totalSynced };
};

export type PaginateStagedRkaSubGiatAktifParams = PaginationParams &
	Partial<ScrapeRkaSubGiatAktifParams>;

export const paginateStagedRkaSubGiatAktif = async (
	params: PaginateStagedRkaSubGiatAktifParams = {}
) => {
	const limit = Math.min(params.limit || DEFAULT_PAGINATION_LIMIT, MAX_PAGINATION_LIMIT);
	const cursor = params.cursor;
	const tahun = params.tahun || new Date().getFullYear();
	const { idJadwal, idSkpd } = params;

	const conditions: SQL[] = [eq(stgRiRkaSubGiatAktif.tahun, tahun)];
	if (idJadwal) conditions.push(eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpd));
	if (cursor !== null && cursor !== undefined) conditions.push(lt(stgRiRkaSubGiatAktif.id, cursor));

	const rows = await db
		.select({
			id: stgRiRkaSubGiatAktif.id,
			idSubGiat: stgRiRkaSubGiatAktif.idSubGiat,
			idSkpd: stgRiRkaSubGiatAktif.idSkpd,
			kode: stgRiRkaSubGiatAktif.kode,
			nama: stgRiRkaSubGiatAktif.nama,
			namaSubSkpd: stgRiRkaSubGiatAktif.namaSubSkpd,
			pagu: stgRiRkaSubGiatAktif.pagu,
			paguMurni: stgRiRkaSubGiatAktif.paguMurni,
			status: stgRiRkaSubGiatAktif.status
		})
		.from(stgRiRkaSubGiatAktif)
		.where(and(...conditions))
		.orderBy(desc(stgRiRkaSubGiatAktif.id))
		.limit(limit + 1)
		.all();
	// console.log({ rows });

	const hasMore = rows.length > limit;
	const items = hasMore ? rows.slice(0, limit) : rows;

	const nextCursor = items.length > 0 ? items[items.length - 1]?.id : null;
	return { items, nextCursor, hasMore };
};

export type SyncRkaSubGiatAktifParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaSubGiatAktif = async (params: SyncRkaSubGiatAktifParams) => {
	sendProcess.start(params, 'syncRkaSubGiatAktif');
	const { tahun: tahunParam, idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size, id_daerah: idDaerah } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaSubGiatAktif.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaSubGiatAktif.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaSubGiatAktif.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaSubGiatAktif.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaSubGiatAktif)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [
			...baseCondition,
			gt(stgRiRkaSubGiatAktif.id, lastId)
		];

		const data = await db
			.select()
			.from(stgRiRkaSubGiatAktif)
			.where(and(...condition))
			.orderBy(stgRiRkaSubGiatAktif.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatSchema>[] = data.map((item) => {
			const doc: BlSubGiatAktifSipd & BlSubGiatByTahunDaerahSipd = JSON.parse(item.rawJson);
			const skpdParams = { id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd };

			const id = generateRkaSubGiatId(skpdParams, {
				id_jadwal: item.idJadwal,
				id_sub_giat: item.idSubGiat
			});
			const rkaSubGiatAktifId = generateRkaSubGiatAktifId(skpdParams, {
				id_sub_giat: item.idSubGiat,
				tahun: item.tahun
			});
			let rkaSubGiatMurniId: string | null = null;
			let rkaGiatMurniId: string | null = null;
			let rkaSkpdMurniId: string | null = null;
			if (item.idJadwalMurni) {
				rkaSubGiatMurniId = generateRkaSubGiatId(skpdParams, {
					id_jadwal: item.idJadwalMurni,
					id_sub_giat: item.idSubGiat
				});
				rkaGiatMurniId = generateRkaGiatId(skpdParams, {
					id_jadwal: item.idJadwalMurni,
					id_giat: doc.id_giat || 0
				});
				rkaSkpdMurniId = generateRkaSkpdId(skpdParams, { id_jadwal: item.idJadwalMurni });
			}
			const rkaGiatId = generateRkaGiatId(skpdParams, {
				id_jadwal: item.idJadwal,
				id_giat: doc.id_giat || 0
			});
			const rkaSkpdId = generateRkaSkpdId(skpdParams, { id_jadwal: item.idJadwal });
			const daerahId = generateIdDaerahKabKota(doc.id_daerah);

			return {
				id,
				rkaGiatMurniId,
				kodeSubGiat: item.kode,
				namaSubGiat: item.nama,
				waktuAwal: Number(doc.waktu_awal || 1),
				waktuAkhir: Number(doc.waktu_akhir || 12),
				pagu: Number(item.pagu || doc.pagu || 0),
				paguMurni: Number(item.paguMurni || doc.pagu_murni || 0),
				paguIndikatif: Number(doc.pagu_indikatif || 0),
				paguNDepan: Number(doc.pagu_n_depan || 0),
				paguNLalu: Number(doc.pagu_n_lalu || 0),
				paguN2Depan: Number(doc.pagu_n2_depan || 0),
				paguN2Lalu: Number(doc.pagu_n2_lalu || 0),
				rkpdMurni: Number(doc.rkpd_murni || 0),
				rkpdPak: Number(doc.rkpd_pak || 0),
				kuaMurni: Number(doc.kua_murni || 0),
				kuaPak: Number(doc.kua_pak || 0),

				daerahId: daerahId,
				bidurId: uuidV7FromNumberId(item.idBidur),
				skpdId: uuidV7FromNumberId(item.idSkpd),
				subSkpdId: uuidV7FromNumberId(item.idSubSkpd),
				programId: uuidV7FromNumberId(doc.id_program || 1),
				giatId: uuidV7FromNumberId(doc.id_giat || 1),
				subGiatId: uuidV7FromNumberId(item.idSubGiat),
				rkaGiatId,
				rkaSkpdId,
				rkaSkpdMurniId,
				rkaSubGiatMurniId,
				rkaSubGiatAktifId,
				jadwalId: uuidV7FromNumberId(item.idJadwal),

				kunciBl: Number(doc.kunci_bl || 0),
				kunciBlRinci: Number(doc.kunci_bl_rinci || 0),

				kodeUrusan: doc.kode_urusan,
				namaUrusan: doc.nama_urusan,
				kodeBidur: doc.kode_bidang_urusan,
				namaBidur: doc.nama_bidang_urusan,
				kodeSkpd: doc.kode_skpd,
				namaSkpd: doc.nama_skpd,
				kodeSubSkpd: doc.kode_sub_skpd,
				namaSubSkpd: doc.nama_sub_skpd,
				kodeProgram: doc.kode_program,
				namaProgram: doc.nama_program,
				kodeGiat: doc.kode_giat,
				namaGiat: doc.nama_giat,
				kodeSbl: doc.kode_sbl,

				sipdDaerahId: idDaerah,
				sipdBidurId: item.idBidur,
				sipdSkpdId: item.idSkpd,
				sipdSubSkpdId: item.idSubSkpd,
				sipdProgramId: doc.id_program,
				sipdGiatId: doc.id_giat,
				sipdSubGiatId: item.idSubGiat,
				sipdBlId: doc.id_bl,
				sipdSubBlId: item.idSubBl,
				jadwalMurniId: item.idJadwalMurni ? uuidV7FromNumberId(item.idJadwalMurni) : undefined
			};
		});

		const validData = SyncRkaSubGiatSchema.array().parse(payload);

		await apiFetch.sync({ route: 'syncRkaSubGiat', payload: validData });

		const maxId = data.at(-1)?.id ?? 0;
		await db
			.update(stgRiRkaSubGiatAktif)
			.set({
				syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaSubGiatAktif.rawJson.name)}, 256))`,
				status: 'synced'
			})
			.where(and(gt(stgRiRkaSubGiatAktif.id, lastId), lte(stgRiRkaSubGiatAktif.id, maxId)));

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaSubGiatAktif', count, total);
	}

	sendProcess.success(`Berhasil sync ${count} RKA Sub Kegiatan Aktif`, 'syncRkaSubGiatAktif');
	return { rowsAffected: count };
};

export type CompareRkaSubGiatAktifParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaSubGiatAktif = async (params: CompareRkaSubGiatAktifParams = {}) => {
	sendProcess.start(params, 'compareRkaSubGiatAktif');
	const res = await db
		.update(stgRiRkaSubGiatAktif)
		.set({
			status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaSubGiatAktif.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaSubGiatAktif.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatAktif.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaSubGiatAktif.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaSubGiatAktif.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaSubGiatAktif.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaSubGiatAktif.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaSubGiatAktif.status.name)}
			END`
		})
		.run();

	sendProcess.success('Berhasil compare RKA Sub Kegiatan Aktif', 'compareRkaSubGiatAktif');
	return { rowsAffected: res.rowsAffected };
};
