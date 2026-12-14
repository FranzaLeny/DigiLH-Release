import { apiFetch } from '@electron/fetchers/api';
import {
	generateRkaSubGiatId,
	generateRkaSubGiatItemId,
	generateRkaSubGiatRinciId,
	uuidV7FromNumberId
} from '@electron/utils/id-generator';
import { buildStatusCondition, type CommonSyncParams } from '@electron/utils/staging-filter';
import { SyncRkaSubGiatRinciSchema } from '@electron/validator/perencanaan/rka-sub-giat-rinci';
import type { LaporanRkaListRinciBlSubGiatSipdPayload } from '@shared/types/sipd-perencanaan/rka/laporan/rincian';
import type {
	ListRinciBlSubGiatBySubBlSipdPayload,
	RinciBlSubGiatByTahunDaerahSipd
} from '@shared/types/sipd-perencanaan/rka/rincian/rinci-bl-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { koefisienToVolume } from '@shared/utils/perencanan';
import { and, eq, gt, inArray, lte, type SQL, sql } from 'drizzle-orm';
import type z from 'zod';

import { db } from '../../../db/connection';
import { stgRiRkaRinci, stgRiRkaSubGiatAktif } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';
import { getJadwalAktifSipd } from './rka-jadwal-service';
import { scrapeRkaRinciByJadwal } from './rka-rinci-old-service';

export interface ScrapeRkaRinciParams {
	tahun: number;
	idSkpd?: number;
	idSubGiat?: number | number[];
	idJadwal?: number;
}

// Scrap RKA Rincian Belanja (Item Rinci Sub BL)

type ItemRinciMurni = {
	koefisienMurni?: string;
	volumeMurni?: number;
	hargaSatuanMurni?: number;
	pajakMurni?: number;
	totalHargaMurni?: number;
	satuanMurni?: string;
	spek: string;
	spekMurni?: string;
	hasMurni: boolean;
};

type GetMurniItemsParams = {
	params: ListRinciBlSubGiatBySubBlSipdPayload & { id_sub_skpd: number };
	idSubBl: number;
	hasMurni: boolean;
};

const getMurniForPerubahanItems = async ({ params, idSubBl, hasMurni }: GetMurniItemsParams) => {
	const items = new Map<string, ItemRinciMurni>();

	if (hasMurni) {
		await sipdRiFetch
			.post({ route: 'laporanRkaListRinciBlSubGiat', ...params, timeout: 5000, maxRetry: 5 })
			.then((res) => {
				res.data?.forEach((item) => {
					const key = `${idSubBl}-${item.id_rinci_sub_bl}`;
					items.set(key, {
						koefisienMurni: item.koefisien,
						hargaSatuanMurni: item.harga_satuan,
						totalHargaMurni: item.total_harga,
						pajakMurni: item.pajak,
						volumeMurni: koefisienToVolume(item.koefisien),
						satuanMurni: item.satuan,
						spekMurni: item?.spek || '',
						spek: item?.spek || '',
						hasMurni: true
					});
				});
			});
	}

	await sipdRiFetch
		.post({ route: 'listRinciBlSubGiatBySbl', ...params, timeout: 5000, maxRetry: 5 })
		.then((res) => {
			res.data?.forEach((item) => {
				const key = `${idSubBl}-${item.id_rinci_sub_bl}`;
				const exists = items.get(key);

				if (exists) {
					items.set(key, {
						...exists,
						koefisienMurni: item?.koefisien_murni || exists.koefisienMurni,
						hargaSatuanMurni: item?.harga_satuan_murni || exists.hargaSatuanMurni,
						totalHargaMurni: item?.total_harga_murni || exists.totalHargaMurni,
						spek: item?.spek || exists.spek
					});
				} else {
					items.set(key, { spek: item?.spek || '', hasMurni: false });
				}
			});
		});

	// await Promise.all([setKoefisien, setItems]);
	return items;
};

// const _getMurniItems = async ({ params, idSubBl }: GetMurniItemsParams) => {
// 	const items = new Map<
// 		string,
// 		LaporanRinciBlSubGiatRka & { volume: number; vols: number[]; sats: string[] }
// 	>();
// 	await sipdRiFetch
// 		.post({ route: 'laporanRkaListRinciBlSubGiat', ...params, timeout: 5000, maxRetry: 5 })
// 		.then((res) => {
// 			res.data?.forEach((item) => {
// 				const key = `${idSubBl}-${item.id_rinci_sub_bl}`;
// 				const vols = item.koefisien.split(' x ')?.map(Number)?.filter(Number.isNaN);
// 				const sats = item.koefisien
// 					.split(' ')
// 					?.map((d) => d.trim())
// 					.filter(Boolean);
// 				items.set(key, { ...item, volume: koefisienToVolume(item.koefisien), vols: vols, sats: sats });
// 			});
// 		});

// 	await sipdRiFetch
// 		.post({ route: 'listRinciBlSubGiatBySbl', ...params, timeout: 5000, maxRetry: 5 })
// 		.then((res) => {
// 			res.data?.forEach((item) => {
// 				const key = `${idSubBl}-${item.id_rinci_sub_bl}`;
// 				const exists = items.get(key);
// 				if (exists) {
// 					items.set(key, { ...exists, koefisien: item.koefisien_murni });
// 				}
// 			});
// 		});

// 	return items;
// };

type RkaRinciInput = Omit<typeof stgRiRkaRinci.$inferInsert, 'id' | 'fetchedAt'>;
type RkaRinciDraft = Omit<RkaRinciInput, 'rawJson'> & {
	_rawObj: RinciBlSubGiatByTahunDaerahSipd;
	spek?: string;
};

const getRkaRinciGroupedBySubBl = async (
	tahun: number,
	subBlsIds: Set<number>
): Promise<Map<number, RkaRinciDraft[]>> => {
	const { id_daerah } = getAppConfig();

	const res = await sipdRiFetch.post({ route: 'listRinciBlSubGiatByTahunDaerah', tahun, id_daerah });

	const grouped = new Map<number, RkaRinciDraft[]>();
	const data = res.data || [];

	for (const item of data) {
		if (!item.id_sub_bl || !subBlsIds.has(item.id_sub_bl)) continue;

		const mappedItem: RkaRinciDraft = {
			idSkpd: item.id_skpd || 0,
			idSubSkpd: item.id_sub_skpd || 0,
			idSubGiat: item.id_sub_giat || 0,
			idRinciSubBl: item.id_rinci_sub_bl || 0,
			idSubBl: item.id_sub_bl || 0,
			tahun: item.tahun,
			idBidur: 0,
			idJadwal: 0,
			status: 'new',
			kode: item.kode_standar_harga || item.kode_akun,
			nama: item.nama_standar_harga || item.nama_akun,
			namaSkpd: item.nama_skpd,
			namaSubSkpd: item.nama_sub_skpd,
			namaProgram: item.nama_program,
			namaGiat: item.nama_giat,
			namaSubGiat: item.nama_sub_giat,
			totalHarga: item.total_harga,
			rawMurniJson: null,
			_rawObj: item
		};

		const existing = grouped.get(item.id_sub_bl);
		if (existing) {
			existing.push(mappedItem);
		} else {
			grouped.set(item.id_sub_bl, [mappedItem]);
		}
	}

	data.length = 0;
	return grouped;
};

// const _mapToRkaRinciDraftMurni = (
// 	base: RkaRinciDraft[],
// 	mapData: {
// 		mapMurni?: Map<
// 			string,
// 			LaporanRinciBlSubGiatRka & { volume: number; vols: number[]; sats: string[] }
// 		>;
// 		mapSbl: {
// 			idJadwal: number;
// 			idSubBl: number;
// 			idSubGiat: number;
// 			idBidur: number;
// 			idSkpd: number;
// 			idSubSkpd: number;
// 		};
// 	}
// ): RkaRinciDraft[] => {
// 	const data: RkaRinciDraft[] = [];
// 	base.forEach((baseItem) => {
// 		const key = `${baseItem.idSubBl}-${baseItem.idRinciSubBl}`;
// 		const mapMurni = mapData.mapMurni?.get(key);
// 		if (mapMurni) {
// 			const { sats, vols, satuan, volume, ...murni } = mapMurni;
// 			const [vol_1, vol_2, vol_3, vol_4] = vols;
// 			const raw: RinciBlSubGiatByTahunDaerahSipd = {
// 				...baseItem._rawObj,
// 				id_akun: murni.id_akun,
// 				id_daerah: murni.id_daerah,
// 				id_sub_bl: murni.id_sub_bl,
// 				id_sub_skpd: murni.id_sub_skpd,
// 				koefisien: murni.koefisien,
// 				harga_satuan: murni.harga_satuan,
// 				total_harga: murni.total_harga,
// 				vol_1: vol_1 ?? 0,
// 				vol_2: vol_2 ?? 0,
// 				vol_3: vol_3 ?? 0,
// 				vol_4: vol_4 ?? 0,
// 				nama_standar_harga: murni.nama_standar_harga || null,
// 				volume: volume,
// 				s: murni.spek
// 			};
// 			if (vols?.length === 1) {
// 				raw.sat_1 = satuan;
// 				raw.sat_2 = '';
// 				raw.sat_3 = '';
// 				raw.sat_4 = '';
// 			} else if (vols?.length === sats?.length) {
// 				raw.sat_1 = sats[0] || '';
// 				raw.sat_2 = sats[1] || '';
// 				raw.sat_3 = sats[2] || '';
// 				raw.sat_4 = sats[3] || '';
// 			} else {
// 				const [sat_1, ...rest] = sats;
// 				raw.sat_1 = sat_1 || '';
// 				if (vols?.length >= 4) {
// 					const [s1, s2, ...satss] = rest;
// 					raw.sat_2 = s1 || '';
// 					raw.sat_3 = s2 || '';
// 					raw.sat_4 = satss?.join(' ') || '';
// 				} else if (vols?.length === 3) {
// 					const [s1, ...satss] = rest;
// 					raw.sat_2 = s1 || '';
// 					raw.sat_3 = satss?.join(' ') || '';
// 					raw.sat_4 = '';
// 				} else if (vols?.length === 2) {
// 					raw.sat_2 = rest?.join(' ') || '';
// 					raw.sat_3 = '';
// 					raw.sat_4 = '';
// 				}
// 			}
// 			data.push({
// 				...baseItem,
// 				_rawObj: raw,
// 				idBidur: mapData.mapSbl.idBidur,
// 				idJadwal: mapData.mapSbl.idJadwal,
// 				idSkpd: mapData.mapSbl.idSkpd,
// 				idSubSkpd: mapData.mapSbl.idSubSkpd,
// 				idSubGiat: mapData.mapSbl.idSubGiat,
// 				rawMurniJson: mapMurni ? JSON.stringify(mapMurni) : null
// 			});
// 		}
// 	});
// 	return data;
// };

const mapToRkaRinciDraft = (
	base: RkaRinciDraft[],
	mapData: {
		mapMurni?: Map<string, ItemRinciMurni>;
		mapSbl: {
			idJadwal: number;
			idSubBl: number;
			idSubGiat: number;
			idBidur: number;
			idSkpd: number;
			idSubSkpd: number;
		};
	}
): RkaRinciDraft[] => {
	return base.map((baseItem) => {
		const key = `${baseItem.idSubBl}-${baseItem.idRinciSubBl}`;
		const mapMurni = mapData.mapMurni?.get(key);
		const { spek, ...rest } = mapMurni || { hasMurni: false };
		return {
			...baseItem,
			spek,
			idBidur: mapData.mapSbl.idBidur,
			idJadwal: mapData.mapSbl.idJadwal,
			idSkpd: mapData.mapSbl.idSkpd,
			idSubSkpd: mapData.mapSbl.idSubSkpd,
			idSubGiat: mapData.mapSbl.idSubGiat,
			rawMurniJson: rest?.hasMurni ? JSON.stringify(rest) : null
		};
	});
};

// export const getRkaRinciMurni = async (params: ScrapeRkaRinciParams) => {
// 	const { tahun, idSkpd, idSubGiat, idJadwal: idJadwalParams = 0 } = params;
// 	const { id_daerah: idDaerah, conc_sipd_ri, batch_size: batchSize } = getAppConfig();

// 	sendProcess.start(params, 'getRkaRinciMurni');

// 	const activeJadwal = await getJadwalAktifSipd(tahun);
// 	if (!activeJadwal?.idJadwal) {
// 		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
// 	}
// 	const idJadwal = activeJadwal.id_jadwal_murni;

// 	if (idJadwal !== idJadwalParams) {
// 		throw new Error('Jadwal yang dipilih tidak aktif. Bukan Jadwal Murni.');
// 	}

// 	const activeSubGiatsConditions: SQL[] = [eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal)];

// 	const subGiatIds = idSubGiat ? (Array.isArray(idSubGiat) ? idSubGiat : [idSubGiat]) : [];

// 	if (idSkpd) {
// 		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpd));
// 	}
// 	if (subGiatIds.length) {
// 		activeSubGiatsConditions.push(inArray(stgRiRkaSubGiatAktif.idSubGiat, subGiatIds));
// 	}
// 	const activeSubGiats = await db
// 		.select({
// 			idSkpd: stgRiRkaSubGiatAktif.idSkpd,
// 			idBidur: stgRiRkaSubGiatAktif.idBidur,
// 			idSubSkpd: stgRiRkaSubGiatAktif.idSubSkpd,
// 			idSubGiat: stgRiRkaSubGiatAktif.idSubGiat,
// 			idJadwal: stgRiRkaSubGiatAktif.idJadwal,
// 			idSubBl: stgRiRkaSubGiatAktif.idSubBl,
// 			nama: stgRiRkaSubGiatAktif.nama,
// 			namaSubSkpd: stgRiRkaSubGiatAktif.namaSubSkpd,
// 			paguMurni: stgRiRkaSubGiatAktif.paguMurni,
// 			kode: stgRiRkaSubGiatAktif.kode
// 		})
// 		.from(stgRiRkaSubGiatAktif)
// 		.where(and(...activeSubGiatsConditions))
// 		.all();
// 	if (activeSubGiats.length === 0) {
// 		throw new Error(
// 			'Harus sudah ada record di data stgRiRkaSubGiatAktif. Silakan sinkronkan Sub Kegiatan Aktif terlebih dahulu.'
// 		);
// 	}
// 	const subBlsIds = new Set(activeSubGiats.map((subBl) => subBl.idSubBl));
// 	const groupedItems = await getRkaRinciGroupedBySubBl(tahun, subBlsIds);
// 	if (groupedItems.size === 0) {
// 		throw new Error('Tidak ada data RKA Rincian Belanja yang didapat.');
// 	}
// 	let rowsAffected = 0;
// 	let count = 0;

// 	for (let i = 0; i < activeSubGiats.length; i += conc_sipd_ri) {
// 		const batchRinciDrafts: RkaRinciDraft[] = [];
// 		const batchSubBls = activeSubGiats.slice(i, i + conc_sipd_ri);
// 		await Promise.all(
// 			batchSubBls.map(async (subBl) => {
// 				const subBlRinciItems = groupedItems.get(subBl.idSubBl);
// 				const rinciMurni = groupedItems.delete(subBl.idSubBl);
// 				if (!subBlRinciItems?.length) return;
// 				batchRinciDrafts.push(...mapToRkaRinciDraft(subBlRinciItems, { mapSbl: subBl }));
// 			})
// 		);
// 		if (batchRinciDrafts.length > 0) {
// 			await db.transaction(async (tx) => {
// 				for (let j = 0; j < batchRinciDrafts.length; j += batchSize) {
// 					const chunkDrafts = batchRinciDrafts.slice(j, j + batchSize);
// 					const chunk: RkaRinciInput[] = chunkDrafts.map(({ _rawObj, ...rest }) => ({
// 						...rest,
// 						rawJson: JSON.stringify(_rawObj)
// 					}));
// 					const r = await tx
// 						.insert(stgRiRkaRinci)
// 						.values(chunk)
// 						.onConflictDoUpdate({
// 							target: [
// 								stgRiRkaRinci.idBidur,
// 								stgRiRkaRinci.idSkpd,
// 								stgRiRkaRinci.idSubSkpd,
// 								stgRiRkaRinci.idJadwal,
// 								stgRiRkaRinci.idSubGiat,
// 								stgRiRkaRinci.idSubBl,
// 								stgRiRkaRinci.idRinciSubBl
// 							],
// 							set: {
// 								kode: sql`excluded.${sql.raw(stgRiRkaRinci.kode.name)}`,
// 								nama: sql`excluded.${sql.raw(stgRiRkaRinci.nama.name)}`,
// 								totalHarga: sql`excluded.${sql.raw(stgRiRkaRinci.totalHarga.name)}`,
// 								status: 'updated',
// 								rawJson: sql`excluded.${sql.raw(stgRiRkaRinci.rawJson.name)}`,
// 								fetchedAt: sql`excluded.${sql.raw(stgRiRkaRinci.fetchedAt.name)}`
// 							}
// 						})
// 						.run();

// 					rowsAffected += r.rowsAffected || 0;
// 					sendProcess.start(`saving ${chunk.length} data`, 'saveToStaging');
// 					count += chunk.length;
// 				}
// 			});
// 		}
// 		const messages = `${batchRinciDrafts.length} data dari ${batchSubBls.map((subBl) => `${subBl.kode}`).join(', ')} berhasil disimpan ke staging`;
// 		sendProcess.success(messages, 'saveToStaging');
// 		batchRinciDrafts.length = 0;
// 	}
// 	groupedItems.clear();
// 	if (rowsAffected !== count) {
// 		sendProcess.error(
// 			`Jumlah data tidak cocok. Count: ${count}, rowsAffected on DB: ${rowsAffected}`,
// 			'scrapeRkaRinci'
// 		);
// 	}
// 	sendProcess.success(count, 'scrapeRkaRinci');

// 	return { count };
// };

export const scrapeRkaRinci = async (params: ScrapeRkaRinciParams) => {
	const { tahun, idSkpd, idSubGiat, idJadwal: idJadwalParams } = params;
	const { id_daerah: idDaerah, conc_sipd_ri, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaRinci');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = activeJadwal.idJadwal;
	if (idJadwalParams) {
		if (idJadwal !== idJadwalParams) {
			return await scrapeRkaRinciByJadwal({
				idJadwal: idJadwalParams,
				tahun,
				idSkpd,
				idSubGiat,
				idJadwalMurni: activeJadwal?.id_jadwal_murni
			});
		}
	}

	let idJadwalMurni = 0;
	if (activeJadwal.is_perubahan && activeJadwal.id_jadwal_murni) {
		idJadwalMurni = activeJadwal.id_jadwal_murni;
	}

	const activeSubGiatsConditions: SQL[] = [eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal)];

	const subGiatIds = idSubGiat ? (Array.isArray(idSubGiat) ? idSubGiat : [idSubGiat]) : [];

	if (idSkpd) {
		activeSubGiatsConditions.push(eq(stgRiRkaSubGiatAktif.idSkpd, idSkpd));
	}
	if (subGiatIds.length) {
		activeSubGiatsConditions.push(inArray(stgRiRkaSubGiatAktif.idSubGiat, subGiatIds));
	}
	const activeSubGiats = await db
		.select({
			idSkpd: stgRiRkaSubGiatAktif.idSkpd,
			idBidur: stgRiRkaSubGiatAktif.idBidur,
			idSubSkpd: stgRiRkaSubGiatAktif.idSubSkpd,
			idSubGiat: stgRiRkaSubGiatAktif.idSubGiat,
			idJadwal: stgRiRkaSubGiatAktif.idJadwal,
			idSubBl: stgRiRkaSubGiatAktif.idSubBl,
			nama: stgRiRkaSubGiatAktif.nama,
			namaSubSkpd: stgRiRkaSubGiatAktif.namaSubSkpd,
			paguMurni: stgRiRkaSubGiatAktif.paguMurni,
			kode: stgRiRkaSubGiatAktif.kode
		})
		.from(stgRiRkaSubGiatAktif)
		.where(and(...activeSubGiatsConditions))
		.all();
	if (activeSubGiats.length === 0) {
		throw new Error(
			'Harus sudah ada record di data stgRiRkaSubGiatAktif. Silakan sinkronkan Sub Kegiatan Aktif terlebih dahulu.'
		);
	}
	const subBlsIds = new Set(activeSubGiats.map((subBl) => subBl.idSubBl));
	const groupedItems = await getRkaRinciGroupedBySubBl(tahun, subBlsIds);
	if (groupedItems.size === 0) {
		throw new Error('Tidak ada data RKA Rincian Belanja yang didapat.');
	}
	let rowsAffected = 0;
	let count = 0;

	for (let i = 0; i < activeSubGiats.length; i += conc_sipd_ri) {
		const currentCount = Math.min(i + conc_sipd_ri, activeSubGiats.length);
		sendProcess.progress('scrapeRkaRinci', currentCount, activeSubGiats.length);
		const batchRinciDrafts: RkaRinciDraft[] = [];
		const batchSubBls = activeSubGiats.slice(i, i + conc_sipd_ri);
		await Promise.all(
			batchSubBls.map(async (subBl) => {
				const subBlRinciItems = groupedItems.get(subBl.idSubBl);
				groupedItems.delete(subBl.idSubBl);
				if (!subBlRinciItems || subBlRinciItems.length === 0) return;
				const params: LaporanRkaListRinciBlSubGiatSipdPayload = {
					id_daerah: idDaerah,
					id_sub_bl: subBl.idSubBl,
					is_anggaran: 1,
					id_jadwal: idJadwalMurni,
					id_unit: subBl.idSkpd,
					id_sub_skpd: subBl.idSubSkpd,
					tahun
				};
				const hasMurni = !!subBl.paguMurni && !!idJadwalMurni;

				const murniItems = await getMurniForPerubahanItems({
					params,
					hasMurni,
					idSubBl: subBl.idSubBl
				});
				batchRinciDrafts.push(
					...mapToRkaRinciDraft(subBlRinciItems, { mapMurni: murniItems, mapSbl: subBl })
				);
			})
		);
		if (batchRinciDrafts.length > 0) {
			await db.transaction(async (tx) => {
				for (let j = 0; j < batchRinciDrafts.length; j += batchSize) {
					const chunkDrafts = batchRinciDrafts.slice(j, j + batchSize);
					const chunk: RkaRinciInput[] = chunkDrafts.map(({ _rawObj, spek, ...rest }) => ({
						...rest,
						rawJson: JSON.stringify({ ..._rawObj, spek })
					}));
					const r = await tx
						.insert(stgRiRkaRinci)
						.values(chunk)
						.onConflictDoUpdate({
							target: [
								stgRiRkaRinci.idBidur,
								stgRiRkaRinci.idSkpd,
								stgRiRkaRinci.idSubSkpd,
								stgRiRkaRinci.idJadwal,
								stgRiRkaRinci.idSubGiat,
								stgRiRkaRinci.idSubBl,
								stgRiRkaRinci.idRinciSubBl
							],
							set: {
								kode: sql`excluded.${sql.raw(stgRiRkaRinci.kode.name)}`,
								nama: sql`excluded.${sql.raw(stgRiRkaRinci.nama.name)}`,
								totalHarga: sql`excluded.${sql.raw(stgRiRkaRinci.totalHarga.name)}`,
								status: 'updated',
								rawMurniJson: sql`excluded.${sql.raw(stgRiRkaRinci.rawMurniJson.name)}`,
								rawJson: sql`excluded.${sql.raw(stgRiRkaRinci.rawJson.name)}`,
								fetchedAt: sql`excluded.${sql.raw(stgRiRkaRinci.fetchedAt.name)}`
							}
						})
						.run();

					rowsAffected += r.rowsAffected || 0;
					count += chunk.length;
				}
			});
		}
		const messages = `${batchRinciDrafts.length} data dari ${batchSubBls.map((subBl) => `${subBl.kode}`).join(', ')} berhasil disimpan ke staging`;
		sendProcess.success(messages, 'saveToStaging');
		batchRinciDrafts.length = 0;
	}
	groupedItems.clear();
	if (rowsAffected !== count) {
		sendProcess.error(
			`Jumlah data tidak cocok. Count: ${count}, rowsAffected on DB: ${rowsAffected}`,
			'scrapeRkaRinci'
		);
	}
	sendProcess.success(count, 'scrapeRkaRinci');

	return { count };
};

export type SyncRkaRinciParams = CommonSyncParams & {
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const syncRkaRinci = async (params: SyncRkaRinciParams) => {
	sendProcess.start(params, 'syncRkaRinci');
	const { tahun: tahunParam, idJadwal, idSkpd, idSubGiat, status: statusFilter, ids } = params;
	const { sync_size } = getAppConfig();
	const tahun = tahunParam ?? new Date().getFullYear();
	let lastId = 0;
	let count = 0;

	const baseCondition: (SQL<unknown> | undefined)[] = [eq(stgRiRkaRinci.tahun, tahun)];
	if (idJadwal) baseCondition.push(eq(stgRiRkaRinci.idJadwal, idJadwal));
	if (idSkpd) baseCondition.push(eq(stgRiRkaRinci.idSkpd, idSkpd));
	if (idSubGiat) baseCondition.push(eq(stgRiRkaRinci.idSubGiat, idSubGiat));
	if (ids && ids.length > 0) {
		baseCondition.push(inArray(stgRiRkaRinci.id, ids));
	}
	const statusCond = buildStatusCondition(stgRiRkaRinci.status, statusFilter);
	if (statusCond) baseCondition.push(statusCond);

	const [countRes] = await db
		.select({ total: sql<number>`count(*)` })
		.from(stgRiRkaRinci)
		.where(and(...baseCondition));
	const total = countRes?.total ?? 0;

	while (true) {
		const condition: (SQL<unknown> | undefined)[] = [...baseCondition, gt(stgRiRkaRinci.id, lastId)];

		const data = await db
			.select()
			.from(stgRiRkaRinci)
			.where(and(...condition))
			.orderBy(stgRiRkaRinci.id)
			.limit(sync_size);

		if (data.length === 0) {
			break;
		}

		const payload: z.input<typeof SyncRkaSubGiatRinciSchema>[] = data.map((item) => {
			const doc = JSON.parse(item.rawJson);
			const docMurni = item.rawMurniJson ? JSON.parse(item.rawMurniJson) : null;
			const skpdParams = { id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd };
			const id = generateRkaSubGiatRinciId(skpdParams, {
				id_jadwal: item.idJadwal,
				id_rinci_sub_bl: item.idRinciSubBl
			});
			const rkaSubGiatId = generateRkaSubGiatId(skpdParams, {
				id_jadwal: item.idJadwal,
				id_sub_giat: item.idSubGiat
			});
			const ketId = generateRkaSubGiatItemId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, id: doc.id_ket_sub_bl }
			);

			const subsId = generateRkaSubGiatItemId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_sub_giat: item.idSubGiat, id: doc.id_subs_sub_bl }
			);

			const rkaDanaId = generateRkaSubGiatId(
				{ id_skpd: item.idSkpd, id_sub_skpd: item.idSubSkpd },
				{ id_jadwal: item.idJadwal, id_sub_giat: item.idSubGiat, suffix: doc.id_dana }
			);
			// const isError =
			// 	rkaDanaId === '58a472b9-1bcc-71e5-af9d-c163fc9a3add' &&
			// 	rkaSubGiatId === '9685b0ee-7748-78a8-9793-9e269f23dd2d';

			return {
				id,
				jenisBl: doc.jenis_bl || 'BARANG_JASA',
				kodeAkun: doc.kode_akun || item.kode || '',
				isLokusAkun: doc.is_lokus_akun ? Number(doc.is_lokus_akun) : null,
				lokusAkunTeks: doc.lokus_akun_teks || null,
				kuaMurni: doc.kua_murni || null,
				kuaPak: doc.kua_pak || null,

				standarHargaId: doc.id_standar_harga ? uuidV7FromNumberId(doc.id_standar_harga) : null,
				kodeStandarHarga: doc.kode_standar_harga || null,
				namaStandarHarga: doc.nama_standar_harga || null,
				namaStandarNfs: doc.nama_standar_nfs || null,
				namaJenisUsul: doc.nama_jenis_usul || null,
				namaUsulan: doc.nama_usulan || null,

				koefisien: doc.koefisien || null,
				koefisienMurni: docMurni?.koefisienMurni || doc.koefisien_murni || null,

				spek: doc.spek || null,
				sat1: doc.sat_1 || null,
				sat2: doc.sat_2 || null,
				sat3: doc.sat_3 || null,
				sat4: doc.sat_4 || null,

				vol1: doc.vol_1 ? Number(doc.vol_1) : null,
				vol2: doc.vol_2 ? Number(doc.vol_2) : null,
				vol3: doc.vol_3 ? Number(doc.vol_3) : null,
				vol4: doc.vol_4 ? Number(doc.vol_4) : null,
				volume: doc.volume ? Number(doc.volume) : null,
				volumeMurni: docMurni?.volumeMurni ?? (doc.volume_murni ? Number(doc.volume_murni) : null),

				hargaSatuan: Number(doc.harga_satuan || 0),
				hargaSatuanMurni: Number(docMurni?.hargaSatuanMurni ?? doc.harga_satuan_murni ?? 0),
				pajak: Number(doc.pajak || 0),
				pajakMurni: Number(docMurni?.pajakMurni ?? doc.pajak_murni ?? 0),
				totalHarga: Number(doc.total_harga || item.totalHarga || 0),
				totalHargaMurni: Number(docMurni?.totalHargaMurni ?? doc.total_harga_murni ?? 0),

				setSisaKontrak: Number(doc.set_sisa_kontrak || 0),
				sshLocked: Number(doc.ssh_locked || 0),

				akunId: uuidV7FromNumberId(doc.id_akun),
				rkaSubGiatId,
				kelompokId: subsId,
				keteranganId: ketId,
				rkaSubGiatDanaId: rkaDanaId,

				sipdId: Number(doc.id_rinci_sub_bl || item.idRinciSubBl),
				sipdUnikId: doc.id_unik || null,
				sipdAkunId: doc.id_akun ? Number(doc.id_akun) : 0,
				sipdDanaId: doc.id_dana ? Number(doc.id_dana) : 0,
				sipdStandarHargaId: doc.id_standar_harga ? Number(doc.id_standar_harga) : null,
				sipdBltId: doc.id_blt ? Number(doc.id_blt) : null,
				sipdJenisUsulId: doc.id_jenis_usul ? Number(doc.id_jenis_usul) : null,
				sipdStandarNfsId: doc.id_standar_nfs ? Number(doc.id_standar_nfs) : null,
				sipdUsulanId: doc.id_usulan ? Number(doc.id_usulan) : null
			};
		});

		const validData = SyncRkaSubGiatRinciSchema.array().parse(payload);
		const maxId = data.at(-1)?.id ?? 0;
		try {
			await apiFetch.sync({ route: 'syncRkaSubGiatRinci', payload: validData });
			await db
				.update(stgRiRkaRinci)
				.set({
					syncedHash: sql`hex(sha3(${sql.raw(stgRiRkaRinci.rawJson.name)}, 256))`,
					status: 'synced'
				})
				.where(and(gt(stgRiRkaRinci.id, lastId), lte(stgRiRkaRinci.id, maxId)));
		} catch {}

		lastId = maxId;
		count += data.length;
		sendProcess.progress('syncRkaRinci', count, total);
	}

	sendProcess.success(`Berhasil sync ${count} data RKA Rincian Belanja`, 'syncRkaRinci');
	return { rowsAffected: count };
};

export type CompareRkaRinciParams = {
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
};

export const compareRkaRinci = async (params: CompareRkaRinciParams) => {
	sendProcess.start(params, 'compareRkaRinci');
	const { tahun, idJadwal, idSkpd, idSubGiat } = params;
	const conditions: SQL[] = [];
	if (tahun) conditions.push(eq(stgRiRkaRinci.tahun, tahun));
	if (idJadwal) conditions.push(eq(stgRiRkaRinci.idJadwal, idJadwal));
	if (idSkpd) conditions.push(eq(stgRiRkaRinci.idSkpd, idSkpd));
	if (idSubGiat) conditions.push(eq(stgRiRkaRinci.idSubGiat, idSubGiat));

	const baseQuery = db.update(stgRiRkaRinci).set({
		status: sql`CASE 
				WHEN ${sql.raw(stgRiRkaRinci.syncedHash.name)} IS NULL THEN 'new'
				WHEN ${sql.raw(stgRiRkaRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaRinci.syncedHash.name)} != hex(sha3(${sql.raw(stgRiRkaRinci.rawJson.name)}, 256)) THEN 'updated'
				WHEN ${sql.raw(stgRiRkaRinci.syncedHash.name)} IS NOT NULL AND ${sql.raw(stgRiRkaRinci.syncedHash.name)} = hex(sha3(${sql.raw(stgRiRkaRinci.rawJson.name)}, 256)) THEN 'synced'
				ELSE ${sql.raw(stgRiRkaRinci.status.name)}
			END`
	});

	const res =
		conditions.length > 0 ? await baseQuery.where(and(...conditions)).run() : await baseQuery.run();

	sendProcess.success('Berhasil compare RKA Rincian Belanja', 'compareRkaRinci');
	return { rowsAffected: res.rowsAffected };
};
