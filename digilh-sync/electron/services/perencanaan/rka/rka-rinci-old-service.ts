import type { LaporanRkaListRinciBlSubGiatSipdPayload } from '@shared/types/sipd-perencanaan/rka/laporan/rincian';
import type {
	ListRinciBlSubGiatBySubBlSipdPayload,
	RinciBlSubGiatByTahunDaerahSipd
} from '@shared/types/sipd-perencanaan/rka/rincian/rinci-bl-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';
import { koefisienToVolume } from '@shared/utils/perencanan';
import { and, eq, inArray, type SQL, sql } from 'drizzle-orm';

import { db } from '../../../db/connection';
import { stgRiRkaRinci, stgRiRkaSubGiatAktif } from '../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../fetchers/sipd-ri';
import { sendProcess } from '../../../utils/logger';

interface ScrapeRkaRinciParams {
	tahun: number;
	idSkpd?: number;
	idSubGiat?: number | number[];
	idJadwal: number;
	idJadwalMurni?: number;
}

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
						koefisienMurni: item?.koefisien_murni,
						hargaSatuanMurni: item?.harga_satuan_murni,
						totalHargaMurni: item?.total_harga_murni,
						spek: item?.spek
					});
				} else {
					items.set(key, { spek: item?.spek || '', hasMurni: false });
				}
			});
		});

	return items;
};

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

export const scrapeRkaRinciByJadwal = async (params: ScrapeRkaRinciParams) => {
	const { tahun, idSkpd, idSubGiat, idJadwal, idJadwalMurni } = params;
	const { id_daerah: idDaerah, conc_sipd_ri, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaRinciByJadwal');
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
		const batchRinciDrafts: RkaRinciDraft[] = [];
		const batchSubBls = activeSubGiats.slice(i, i + conc_sipd_ri);
		await Promise.all(
			batchSubBls.map(async (subBl) => {
				const subBlRinciCurrentItems = groupedItems.get(subBl.idSubBl);
				const params: LaporanRkaListRinciBlSubGiatSipdPayload = {
					id_daerah: idDaerah,
					id_sub_bl: subBl.idSubBl,
					is_anggaran: 1,
					id_jadwal: idJadwalMurni,
					id_unit: subBl.idSkpd,
					id_sub_skpd: subBl.idSubSkpd,
					tahun
				};
				groupedItems.delete(subBl.idSubBl);
				const subBlLaporan = await sipdRiFetch.post({
					route: 'laporanRkaListRinciBlSubGiat',
					...params,
					timeout: 5000,
					maxRetry: 5
				});
				if (!subBlLaporan?.data?.length) return;

				const hasMurni = !!subBl.paguMurni && !!idJadwalMurni;
				sendProcess.start(`...${subBl.kode}`, 'getMurniForPerubahanItems');
				const subBlRinciItems: RkaRinciDraft[] = [];

				for (const item of subBlLaporan?.data || []) {
					const currRinci = subBlRinciCurrentItems?.find((i) => i.idRinciSubBl === item.id_rinci_sub_bl);
					const volume = koefisienToVolume(item.koefisien);
					const vols = item.koefisien.split(' x ')?.map(Number)?.filter(Number.isNaN);
					const sats = item.satuan
						.split(' ')
						?.map((d) => d.trim())
						.filter(Boolean);

					const isSame =
						!!currRinci &&
						currRinci._rawObj.volume === volume &&
						currRinci._rawObj.harga_satuan === item.harga_satuan &&
						currRinci._rawObj.total_harga === item.total_harga &&
						currRinci._rawObj.pajak === item.pajak;
					const [vol_1, vol_2, vol_3, vol_4] = vols;

					const rawObj: RinciBlSubGiatByTahunDaerahSipd = {
						id_skpd: subBl.idSkpd,
						id_sub_skpd: subBl.idSubSkpd,
						id_sub_giat: subBl.idSubGiat,
						id_sub_bl: subBl.idSubBl,
						tahun: item.tahun,
						id_rinci_sub_bl: item.id_rinci_sub_bl,
						created_at: currRinci?._rawObj?.created_at || new Date().toISOString(),
						updated_at: currRinci?._rawObj?.updated_at || new Date().toISOString(),
						created_user: currRinci?._rawObj?.created_user || 0,
						updated_user: currRinci?._rawObj?.updated_user || 0,
						harga_satuan: item.harga_satuan,
						id_akun: item.id_akun,
						id_daerah: item.id_daerah,
						id_dana: currRinci?._rawObj?.id_dana || 0,
						id_standar_harga: item.id_standar_harga || currRinci?._rawObj?.id_standar_harga || 0,
						koefisien: item.koefisien,
						nama_akun: item.nama_akun,
						nama_standar_harga: item.nama_standar_harga,
						nama_sub_giat: subBl.nama,
						nama_sub_skpd: subBl.namaSubSkpd,
						id_giat: currRinci?._rawObj.id_giat || 0,
						id_ket_sub_bl: currRinci?._rawObj.id_ket_sub_bl || 0,
						id_program: currRinci?._rawObj.id_program || 0,
						id_subs_sub_bl: currRinci?._rawObj.id_subs_sub_bl || 0,
						id_unit: currRinci?._rawObj.id_unit || 0,
						id_unik: currRinci?._rawObj.id_unik || '',
						is_lokus_akun: currRinci?._rawObj.is_lokus_akun || 0,
						jenis_bl: item.jenis_bl,
						kode_akun: item.kode_akun,
						kode_standar_harga: currRinci?._rawObj.kode_standar_harga || '',
						lokus_akun_teks: currRinci?._rawObj.lokus_akun_teks || '',
						nama_daerah: currRinci?._rawObj.nama_daerah || '',
						nama_giat: currRinci?._rawObj.nama_giat || '',
						nama_program: currRinci?._rawObj.nama_program || '',
						nama_skpd: currRinci?._rawObj.nama_skpd || '',
						nama_unit: currRinci?._rawObj.nama_unit || '',
						pajak: item.pajak,
						sat_1: isSame ? currRinci?._rawObj?.sat_1 : sats[0],
						sat_2: isSame ? currRinci?._rawObj?.sat_2 : sats[1],
						sat_3: isSame ? currRinci?._rawObj?.sat_3 : sats[2],
						sat_4: isSame ? currRinci?._rawObj?.sat_4 : sats[3],
						vol_1: isSame ? currRinci?._rawObj?.vol_1 : vol_1,
						vol_2: isSame ? currRinci?._rawObj?.vol_2 : vol_2,
						vol_3: isSame ? currRinci?._rawObj?.vol_3 : vol_3,
						vol_4: isSame ? currRinci?._rawObj?.vol_4 : vol_4,
						total_harga: item.total_harga,
						volume: volume
					};

					if (vols?.length === 1) {
						rawObj.sat_1 = item.satuan;
						rawObj.sat_2 = '';
						rawObj.sat_3 = '';
						rawObj.sat_4 = '';
					} else if (vols?.length === sats?.length) {
						rawObj.sat_1 = sats[0] || '';
						rawObj.sat_2 = sats[1] || '';
						rawObj.sat_3 = sats[2] || '';
						rawObj.sat_4 = sats[3] || '';
					} else {
						const [sat_1, ...rest] = sats;
						rawObj.sat_1 = sat_1 || '';
						if (vols?.length >= 4) {
							const [s1, s2, ...satss] = rest;
							rawObj.sat_2 = s1 || '';
							rawObj.sat_3 = s2 || '';
							rawObj.sat_4 = satss?.join(' ') || '';
						} else if (vols?.length === 3) {
							const [s1, ...satss] = rest;
							rawObj.sat_2 = s1 || '';
							rawObj.sat_3 = satss?.join(' ') || '';
							rawObj.sat_4 = '';
						} else if (vols?.length === 2) {
							rawObj.sat_2 = rest?.join(' ') || '';
							rawObj.sat_3 = '';
							rawObj.sat_4 = '';
						}
					}
					subBlRinciItems.push({
						_rawObj: rawObj,
						idBidur: subBl.idBidur,
						idSkpd: subBl.idSkpd,
						idSubSkpd: subBl.idSubSkpd,
						idJadwal: subBl.idJadwal,
						idSubGiat: subBl.idSubGiat,
						idSubBl: subBl.idSubBl,
						idRinciSubBl: item.id_rinci_sub_bl,
						tahun: item.tahun,
						kode: currRinci?.kode || item.kode_akun,
						nama: currRinci?.nama || item.nama_akun,
						namaSkpd: currRinci?.namaSkpd || '',
						namaSubSkpd: currRinci?.namaSubSkpd || '',
						namaProgram: currRinci?.namaProgram || '',
						namaGiat: currRinci?.namaGiat || '',
						namaSubGiat: currRinci?.namaSubGiat || '',
						totalHarga: item.total_harga,
						rawMurniJson: null,
						status: 'new'
					});
				}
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
					sendProcess.start(`saving ${chunk.length} data`, 'saveToStaging');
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
