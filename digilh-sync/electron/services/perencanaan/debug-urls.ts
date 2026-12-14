/** biome-ignore-all lint/suspicious/noConsole: <log> */

import { db } from '@electron/db/connection';
import {
	stgPetaSpj,
	stgRiRkaSubGiatAktif,
	stgRiRkaSubGiatDana,
	stgRiSkpd
} from '@electron/db/schema';
import { sipdPetaFetch } from '@electron/fetchers/sipd-peta';
import { getAppConfig } from '@shared/utils/app-config';
import { eq } from 'drizzle-orm';

import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { scrapeDaerah } from './daerah-service';
import { getJadwalAktifSipd } from './rka';

export const debugUrlsService = async () => {
	const data = await scrapeDaerah({ tahun: 2026 });

	console.log(data);
	throw new Error('Gagal debugUrls');
};
export const debugUrlsDb = async () => {
	const data = await db.select().from(stgPetaSpj).all();

	console.log({ data });
	const records: Record<string, unknown> = {};
	if (data) {
		const firstRow = data[0];
		console.log({ firstRow });

		if (typeof firstRow === 'object') {
			for (const item of data) {
				const [_bku, skpd, , , sbl, akun] = item.idSpj.split('-');
				if (skpd && sbl && akun) {
					const [, , , , , p6] = akun.split('.');
					if (p6) {
						console.log(p6);
					}
				}
				for (const [key, val] of Object.entries(item)) {
					if (!records[key]) {
						const trimVal = typeof val === 'string' ? val.trim() : val;
						if (trimVal) records[key] = trimVal;
					}
				}
			}
		}
	}
	console.log({ records, length: data?.length, keys: Object.keys(records) });
	throw new Error('Gagal scrap RKA SKPD');
};

export const debugUrlsPeta = async () => {
	const data = await sipdPetaFetch.get({ route: 'listSkpd', tahun: 2026 });

	console.log({ data });
	const records: Record<string, unknown> = {};
	if (data) {
		const firstRow = data[0];
		console.log({ firstRow });

		if (typeof firstRow === 'object') {
			for (const item of data) {
				for (const [key, val] of Object.entries(item)) {
					if (!records[key]) {
						const trimVal = typeof val === 'string' ? val.trim() : val;
						if (trimVal) records[key] = trimVal;
					}
				}
			}
		}
	}
	console.log({ records, length: data?.length, keys: Object.keys(records) });
	throw new Error('Gagal scrap RKA SKPD');
};

export const debugUrls34 = async () => {
	const grouped = new Map<number, unknown[]>();
	const danaSubBl = await db
		.select()
		.from(stgRiRkaSubGiatDana)
		.where(eq(stgRiRkaSubGiatDana.idSkpd, 1871))
		// .groupBy(stgRiRkaSubGiatDana.idSubBl)
		.all();

	danaSubBl.forEach((d) => {
		const items = grouped.get(d.idSubBl);
		if (!items) {
			grouped.set(d.idSubBl, [d]);
			return;
		}
		items.push(d);
		grouped.set(d.idSubBl, items);
	});
	grouped.forEach((items) => {
		if (items.length > 1) {
			console.log({ items });
		}
	});
	throw new Error('Gagal scrap RKA SKPD');
};
const _ccc = [
	{
		id_standar_harga: 4818240,
		kode_kel_standar_harga: '1.1.12.01.01.0001',
		nama_kel_standar_harga: 'Bahan Bangunan dan Konstruksi',
		kode_standar_harga: '1.1.12.01.01.0001.01929',
		nama_standar_harga: 'Semen',
		spek: 'Produk dalam negeri 40 kg (type 1-3)',
		satuan: 'SAK',
		harga: 54855,
		id_akun: '33258',
		kode_akun: '5.1.02.01.001.00001'
	},
	{
		id_standar_harga: 5041360,
		kode_kel_standar_harga: '1.3.02.01.03.0004',
		nama_kel_standar_harga: 'Electric Generating Set',
		kode_standar_harga: '1.3.02.01.03.0004.00001',
		nama_standar_harga: 'Pemeliharaan Genset',
		spek: '75 KVA',
		satuan: 'Unit / Tahun',
		harga: 8640000,
		id_akun: '33375',
		kode_akun: '5.1.02.01.004.00022'
	},
	{
		id_standar_harga: 5013570,
		kode_kel_standar_harga: '1.3.02.01.03.0004',
		nama_kel_standar_harga: 'Electric Generating Set',
		kode_standar_harga: '1.3.02.01.03.0004.00001',
		nama_standar_harga: 'Pengadaan Genzet (Luncuran 2025)',
		satuan: 'Unit',
		harga: 46860000,
		id_akun: '36290',
		kode_akun: '5.2.02.01.003.00004',
		spek: 'Nilai pagu dana di atas Rp. 200 juta s.d. Rp. 500 juta'
	},
	{
		id_standar_harga: 5013677,
		kode_kel_standar_harga: '1.1.12.01.01.0012',
		nama_kel_standar_harga: 'Bahan Lainnya',
		kode_standar_harga: '1.1.12.01.01.0012.00001',
		nama_standar_harga: 'Kayu Bakar',
		spek: '-',
		satuan: 'Paket',
		harga: 1000000,
		id_akun: '33268',
		kode_akun: '5.1.02.01.001.00012'
	}
];
export const debugUrlsxx = async () => {
	console.log('debugUrls');

	const response = await sipdRiFetch.post({
		route: 'listLokasiByProvinsi',
		tahun: 2026,
		id_daerah: 418,
		// id_unit: 1871,
		// is_prop: 0,
		// id_jadwal: 2282
		// kelompok: 1,
		// tipe: 'SSH',
		timeout: 10000
		// length: 100000,
		// start: 0
		// id_unit: 1871,
		// is_prop: 0,
		// id_jadwal: 1627
		// id_tahap: 2
		// id_jadwal: 589
		// is_anggaran: 1
	});

	// listRinciBlSubGiatBySbl

	const { data, ...others } = response;
	// console.log({ data });

	// console.log({ response });
	// const exists = new Map<string, unknown[]>();
	const records: Record<string, unknown> = {};
	if (data) {
		const firstRow = data[0];
		console.log({ firstRow });

		if (typeof firstRow === 'object') {
			for (const item of data) {
				// const kode = `${item.id_skpd}.${item.id_sub_skpd}.${item.id_program}.${item.id_giat}.${item.id_sub_bl}`;
				// const existing = exists.get(kode);
				// if (existing) {
				// 	console.log({ existing, item });
				// } else {
				// 	exists.set(kode, [item]);
				// }
				// // if (!item.id_bl || !item.sasaran.trim()) {
				// // 	console.log({ item });
				// // }

				for (const [key, val] of Object.entries(item)) {
					if (!records[key]) {
						const trimVal = typeof val === 'string' ? val.trim() : val;
						if (trimVal) records[key] = trimVal;
					}
				}
			}
		}
	}
	console.log({ records, others, length: data.length, keys: Object.keys(records) });
	throw new Error('Gagal scrap RKA SKPD');
};
export const debugUrlssss = async () => {
	console.log('debugUrlswww');
	const skpds = await db
		.selectDistinct({ idUnit: stgRiSkpd.idSkpd })
		.from(stgRiSkpd)
		.where(eq(stgRiSkpd.tahun, 2026))
		.all();
	console.log({ skpds });

	for await (const { idUnit } of skpds) {
		const res = await sipdRiFetch.post({
			route: 'listPembiayaanByUnit',
			tipe_pembiayaan: 'penerimaan',
			tahun: 2026,
			id_daerah: 424,
			id_unit: idUnit
		});
		console.log({ res });
		if (res?.data && res.data.length > 0) {
			for await (const item of res.data) {
				const biaya = await sipdRiFetch.post({
					route: 'pembiayaanView',
					id_daerah: item.id_daerah,
					id_pembiayaan: item.id_pembiayaan,
					tahun: item.tahun
				});
				console.log({ biaya: biaya.data });
			}
		}
	}

	// listRinciBlSubGiatBySbl

	// console.log({ data });

	// console.log({ response });
	// const exists = new Map<string, unknown[]>();
	// const records: Record<string, unknown> = {};
	// if (data) {
	// 	const firstRow = data[0];
	// 	console.log({ firstRow });

	// 	if (typeof firstRow === 'object') {
	// 		for (const item of data) {
	// 			// const kode = `${item.id_skpd}.${item.id_sub_skpd}.${item.id_program}.${item.id_giat}.${item.id_sub_bl}`;
	// 			// const existing = exists.get(kode);
	// 			// if (existing) {
	// 			// 	console.log({ existing, item });
	// 			// } else {
	// 			// 	exists.set(kode, [item]);
	// 			// }
	// 			// // if (!item.id_bl || !item.sasaran.trim()) {
	// 			// // 	console.log({ item });
	// 			// // }

	// 			for (const [key, val] of Object.entries(item)) {
	// 				if (!records[key]) {
	// 					const trimVal = typeof val === 'string' ? val.trim() : val;
	// 					if (trimVal) records[key] = trimVal;
	// 				}
	// 			}
	// 		}
	// 	}
	// }
	// console.log({ records, others, length: data.length, keys: Object.keys(records) });
	throw new Error('Gagal scrap RKA SKPD');
};

export const debugUrls = async () => {
	console.log('debugUrls');

	const response = await sipdRiFetch.post({
		route: 'listPendapatanByUnit',
		id_daerah: 424,
		tahun: 2026,
		// id_giat: 16225,
		// id_skpd: 1871,
		// id_sub_skpd: 1871,
		// id_program: 3670,
		id_unit: 1871
		// id_jadwal: 2282
		// is_anggaran: 0
		// id_unit: 1871,
		// is_prop: 0,
		// id_jadwal: 1627
		// id_tahap: 2
		// id_jadwal: 589
	});

	// listRinciBlSubGiatBySbl

	const { data, ...others } = response;
	console.log({ data });

	// console.log({ data });
	const records: Record<string, unknown> = {};
	if (data) {
		const firstRow = data[0];
		console.log({ firstRow });

		if (typeof firstRow === 'object') {
			for (const item of data) {
				// console.log(item.kode_rpjm);

				for (const [key, val] of Object.entries(item)) {
					if (!records[key]) {
						const trimVal = typeof val === 'string' ? val.trim() : val;
						if (trimVal) records[key] = trimVal;
					}
				}

				// const kode = `${item.id_skpd}.${item.id_sub_skpd}.${item.id_program}.${item.id_giat}`;
				// if (uniqData.has(kode)) {
				// 	console.log('duplikat', kode);
				// }
				// uniqData.add(kode);
				// if (item.kode_sub_giat === 'X.XX.01.2.01.0002' && item.nama_sub_skpd === 'INSPEKTORAT DAERAH') {
				// 	console.log({ item });
				// }
				// if (item.vol_3 > 6) {
				// 	console.log({ item });
				// }
			}
		}
	}
	console.log({ records, others, length: data?.length, keys: Object.keys(records) });
	throw new Error('Gagal scrap RKA SKPD');
};

export const _debugUrls = async () => {
	const { id_daerah: idDaerah, conc_sipd_ri, tahun } = getAppConfig();

	// Automatically get active schedule from SIPD-RI before fetching
	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		console.warn('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
		return;
	}
	const idJadwal = activeJadwal.idJadwal;
	let idJadwalMurni = 0;
	if (activeJadwal.is_perubahan && activeJadwal.id_jadwal_murni) {
		idJadwalMurni = activeJadwal.id_jadwal_murni;
	}
	// Syarat 2: stgRiRkaSubGiatAktif must exist
	const activeSubGiats = await db
		.select({
			idSkpd: stgRiRkaSubGiatAktif.idSkpd,
			idBidur: stgRiRkaSubGiatAktif.idBidur,
			idSubSkpd: stgRiRkaSubGiatAktif.idSubSkpd,
			idSubGiat: stgRiRkaSubGiatAktif.idSubGiat,
			idSubBl: stgRiRkaSubGiatAktif.idSubBl,
			nama: stgRiRkaSubGiatAktif.nama,
			namaSubSkpd: stgRiRkaSubGiatAktif.namaSubSkpd,
			paguMurni: stgRiRkaSubGiatAktif.paguMurni
		})
		.from(stgRiRkaSubGiatAktif)
		.where(eq(stgRiRkaSubGiatAktif.idJadwal, idJadwal))
		.all();
	if (activeSubGiats.length === 0) {
		console.warn(
			'Harus sudah ada record di data stgRiRkaSubGiatAktif. Silakan sinkronkan Sub Kegiatan Aktif terlebih dahulu.'
		);
		return;
	}

	const activeSubGiatMap = new Map<number, (typeof activeSubGiats)[0]>();
	for (const sg of activeSubGiats) {
		activeSubGiatMap.set(sg.idSubBl, sg);
	}

	const recordsmurni: Record<string, unknown> = {};
	try {
		if (idJadwalMurni) {
			const subBls = [...activeSubGiats.filter((subBl) => !!subBl.paguMurni)];
			console.log({ subBls: subBls.length });
			for (let i = 0; i < subBls.length; i += conc_sipd_ri) {
				const batch = subBls.slice(i, i + conc_sipd_ri);

				await Promise.all(
					batch.map(async (subBl, index) => {
						if (!subBl.paguMurni) {
							console.info(
								`[SIPD-RI Scraper] Sub BL: ${subBl.nama} pada skpd ${subBl.namaSubSkpd} tidak memiliki pagu murni skip.`
							);
							return;
						}

						console.info(`${(i * conc_sipd_ri) + index + 1}: ${subBl.nama}...`);

						const res = await sipdRiFetch
							.post({
								route: 'listRinciBlSubGiatBySbl',
								id_daerah: idDaerah,
								tahun,
								id_sub_bl: subBl.idSubBl,
								is_anggaran: 1,
								id_jadwal: idJadwalMurni,
								id_unit: subBl.idSkpd
								// id_sub_skpd: subBl.idSubSkpd
							})
							.catch(() => ({ data: [] }));
						(res.data || []).forEach((item) => {
							// const kode = `${item.id_skpd}.${item.id_sub_skpd}.${item.id_program}.${item.id_giat}`;
							// if (uniqData.has(kode)) {
							// 	console.log('duplikat', kode);
							// }
							// uniqData.add(kode);
							// if (item.kode_sub_giat === 'X.XX.01.2.01.0002' && item.nama_sub_skpd === 'INSPEKTORAT DAERAH') {
							// 	console.log({ item });
							// }
							for (const [key, val] of Object.entries(item)) {
								if (!recordsmurni[key]) {
									const trimVal = typeof val === 'string' ? val.trim() : val;
									if (trimVal) recordsmurni[key] = trimVal;
								}
							}
						});
					})
				);
				console.log(i);
			}
		}

		console.log({ recordsmurni });
	} catch (error) {
		console.log({ error });
	}
};
