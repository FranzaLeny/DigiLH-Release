import { AppError, resolveOrThrow } from '@core/utils/error';
import { findManyAkunByCodes } from '@modules/perencanaan/akun/akun.repository';

import { findManyRinciTotalsForSkpd } from './rka-lap-bl-skpd.repository';
import { findManySubGiatForLaporan } from './rka-lap-bl-sub-giat.repository';
import type {
	LapRkaRingkasanSkpd,
	LapRkaRingkasanSkpdItem,
	LapRkaRingkasanSkpdQuery
} from './rka-lap-ringkasan-skpd.model';
import {
	findManyPendapatanTotalsForRingkasan,
	findManyRkaPembiayaanByFilter,
	findManyRkaPembiayaanBySkpdAndJadwal
} from './rka-lap-ringkasan-skpd.repository';
import { resolveLaporanSignatures } from './rka-lap-shared.constants';
import { findRkaSkpdByIdForLaporan } from './rka-lap-shared.repository';

const formatNumber = (val: string | number | null | undefined): number => {
	if (!val) return 0;
	return typeof val === 'number' ? val : Number(val) || 0;
};

const getPrefixes = (code: string): string[] => {
	const parts = code.split('.');
	const prefixes: string[] = [];
	for (let i = 1; i <= Math.min(parts.length, 3); i++) {
		prefixes.push(parts.slice(0, i).join('.'));
	}
	return prefixes;
};

const fetchRingkasanData = async (query: LapRkaRingkasanSkpdQuery) => {
	const { rkaSkpdId, skpdId, jadwalId } = query;

	const rkaSkpd = await findRkaSkpdByIdForLaporan({
		id: rkaSkpdId,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	if (!rkaSkpd) {
		throw new AppError({
			message: 'Data laporan RKA ringkasan SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	const subKegiatanList = await findManySubGiatForLaporan({
		rkaSkpdId: rkaSkpd.id,
		withZeroData: true
	});

	if (subKegiatanList.length === 0) {
		throw new AppError({
			message: 'Data laporan RKA ringkasan SKPD tidak ditemukan.',
			errorCode: 'DATA_NOT_FOUND',
			statusCode: 404
		});
	}

	return { rkaSkpd, subKegiatanList };
};

const accumulateRingkasan = async (
	rkaSkpd: NonNullable<Awaited<ReturnType<typeof findRkaSkpdByIdForLaporan>>>,
	rkaSkpdId: string | undefined,
	skpdId: string | undefined,
	jadwalId: string | undefined,
	subKegiatanList: Awaited<ReturnType<typeof findManySubGiatForLaporan>>,
	isPerubahan: boolean
) => {
	const sumSebelum = new Map<string, number>();
	const sumSesudah = new Map<string, number>();
	const allCodesSet = new Set<string>();

	const accumulate = (code: string, sebelum: number, sesudah: number) => {
		const prefixes = getPrefixes(code);
		for (const p of prefixes) {
			allCodesSet.add(p);
			sumSebelum.set(p, (sumSebelum.get(p) || 0) + sebelum);
			sumSesudah.set(p, (sumSesudah.get(p) || 0) + sesudah);
		}
	};

	const pendapatanItems = await findManyPendapatanTotalsForRingkasan({
		rkaSkpdId: rkaSkpdId ? rkaSkpd.id : undefined,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	for (const p of pendapatanItems) {
		const sebelum = isPerubahan ? formatNumber(p.totalMurni) : 0;
		const sesudah = formatNumber(p.total);
		accumulate(p.kodeAkun, sebelum, sesudah);
	}

	const subGiatIds = subKegiatanList.map((s) => s.id);
	const belanjaItems = await findManyRinciTotalsForSkpd({ subGiatIds });

	for (const b of belanjaItems) {
		const sebelum = isPerubahan ? formatNumber(b.totalHargaMurni) : 0;
		const sesudah = formatNumber(b.totalHarga);
		accumulate(b.kodeAkun, sebelum, sesudah);
	}

	const activePem = await findManyRkaPembiayaanByFilter({
		rkaSkpdId: rkaSkpdId ? rkaSkpd.id : undefined,
		skpdId: rkaSkpdId ? undefined : skpdId,
		jadwalId: rkaSkpdId ? undefined : jadwalId
	});

	let activeSkpdId = skpdId;
	if (activePem.length > 0 && !activeSkpdId) {
		activeSkpdId = activePem[0].skpdId;
	}

	let murniPem: Array<{ kodeAkun: string; uraian: string; total: number }> = [];
	if (isPerubahan && rkaSkpd.jadwalMurniId && activeSkpdId) {
		murniPem = await findManyRkaPembiayaanBySkpdAndJadwal({
			skpdId: activeSkpdId,
			jadwalId: rkaSkpd.jadwalMurniId
		});
	}

	const murniMap = new Map<string, number>();
	for (const m of murniPem) {
		const key = `${m.kodeAkun}-${m.uraian}`;
		murniMap.set(key, m.total);
	}

	const matchedKeys = new Set<string>();
	const pembiayaanItems: Array<{ kodeAkun: string; total: number; totalMurni: number }> =
		activePem.map((a) => {
			const key = `${a.kodeAkun}-${a.uraian}`;
			const totalMurni = murniMap.get(key) || 0;
			if (totalMurni > 0) {
				matchedKeys.add(key);
			}
			return { kodeAkun: a.kodeAkun, total: a.total, totalMurni };
		});

	for (const m of murniPem) {
		const key = `${m.kodeAkun}-${m.uraian}`;
		if (!matchedKeys.has(key)) {
			pembiayaanItems.push({ kodeAkun: m.kodeAkun, total: 0, totalMurni: m.total });
		}
	}

	for (const pem of pembiayaanItems) {
		const sebelum = isPerubahan ? formatNumber(pem.totalMurni) : 0;
		const sesudah = formatNumber(pem.total);
		accumulate(pem.kodeAkun, sebelum, sesudah);
	}

	const akunLookup = new Map<string, string>();
	if (allCodesSet.size > 0) {
		const accounts = await findManyAkunByCodes({ codes: Array.from(allCodesSet) });
		for (const a of accounts) {
			akunLookup.set(a.kodeAkun, a.namaAkun);
		}
	}

	return { sumSebelum, sumSesudah, allCodesSet, akunLookup };
};

const getSortedAccountRows = (
	prefix: string,
	allCodesSet: Set<string>,
	sumSebelum: Map<string, number>,
	sumSesudah: Map<string, number>,
	akunLookup: Map<string, string>
): LapRkaRingkasanSkpdItem[] => {
	const list: LapRkaRingkasanSkpdItem[] = [];
	const filteredCodes = Array.from(allCodesSet).filter((c) => c.startsWith(prefix));

	filteredCodes.sort((a, b) => a.localeCompare(b));

	for (const code of filteredCodes) {
		const beforeVal = sumSebelum.get(code) || 0;
		const afterVal = sumSesudah.get(code) || 0;
		const level = code.split('.').length;

		list.push({
			id: code,
			group: level,
			kodeAkun: code,
			uraian: akunLookup.get(code) || '',
			jumlahSebelum: beforeVal,
			jumlahSesudah: afterVal,
			selisih: afterVal - beforeVal
		});
	}

	return list;
};

const buildRingkasanList = (
	sumSebelum: Map<string, number>,
	sumSesudah: Map<string, number>,
	allCodesSet: Set<string>,
	akunLookup: Map<string, string>
): LapRkaRingkasanSkpdItem[] => {
	const ringkasanList: LapRkaRingkasanSkpdItem[] = [];

	const pendapatanRows = getSortedAccountRows('4', allCodesSet, sumSebelum, sumSesudah, akunLookup);
	ringkasanList.push(...pendapatanRows);

	const totalPendapatanSebelum = sumSebelum.get('4') || 0;
	const totalPendapatanSesudah = sumSesudah.get('4') || 0;

	ringkasanList.push({
		id: 'total_pendapatan',
		group: 4,
		kodeAkun: '',
		uraian: 'Jumlah Pendapatan',
		jumlahSebelum: totalPendapatanSebelum,
		jumlahSesudah: totalPendapatanSesudah,
		selisih: totalPendapatanSesudah - totalPendapatanSebelum
	});

	const belanjaRows = getSortedAccountRows('5', allCodesSet, sumSebelum, sumSesudah, akunLookup);
	ringkasanList.push(...belanjaRows);

	const totalBelanjaSebelum = sumSebelum.get('5') || 0;
	const totalBelanjaSesudah = sumSesudah.get('5') || 0;

	ringkasanList.push({
		id: 'total_belanja',
		group: 4,
		kodeAkun: '',
		uraian: 'Jumlah Belanja',
		jumlahSebelum: totalBelanjaSebelum,
		jumlahSesudah: totalBelanjaSesudah,
		selisih: totalBelanjaSesudah - totalBelanjaSebelum
	});

	const surplusSebelum = totalPendapatanSebelum - totalBelanjaSebelum;
	const surplusSesudah = totalPendapatanSesudah - totalBelanjaSesudah;

	ringkasanList.push({
		id: 'surplus_defisit',
		group: 5,
		kodeAkun: '',
		uraian: 'Total Surplus / (Defisit)',
		jumlahSebelum: surplusSebelum,
		jumlahSesudah: surplusSesudah,
		selisih: surplusSesudah - surplusSebelum
	});

	const totalPenerimaanSebelum = sumSebelum.get('6.1') || 0;
	const totalPenerimaanSesudah = sumSesudah.get('6.1') || 0;

	ringkasanList.push({
		id: 'total_penerimaan_pembiayaan',
		group: 6,
		kodeAkun: '',
		uraian: 'Jumlah Penerimaan Pembiayaan',
		jumlahSebelum: totalPenerimaanSebelum,
		jumlahSesudah: totalPenerimaanSesudah,
		selisih: totalPenerimaanSesudah - totalPenerimaanSebelum
	});

	const totalPengeluaranSebelum = sumSebelum.get('6.2') || 0;
	const totalPengeluaranSesudah = sumSesudah.get('6.2') || 0;

	ringkasanList.push({
		id: 'total_pengeluaran_pembiayaan',
		group: 6,
		kodeAkun: '',
		uraian: 'Jumlah Pengeluaran Pembiayaan',
		jumlahSebelum: totalPengeluaranSebelum,
		jumlahSesudah: totalPengeluaranSesudah,
		selisih: totalPengeluaranSesudah - totalPengeluaranSebelum
	});

	const netoSebelum = totalPenerimaanSebelum - totalPengeluaranSebelum;
	const netoSesudah = totalPenerimaanSesudah - totalPengeluaranSesudah;

	ringkasanList.push({
		id: 'pembiayaan_neto',
		group: 7,
		kodeAkun: '',
		uraian: 'Pembiayaan Neto',
		jumlahSebelum: netoSebelum,
		jumlahSesudah: netoSesudah,
		selisih: netoSesudah - netoSebelum
	});

	return ringkasanList;
};

export const getLaporanRkaRingkasanSkpd = async (
	query: LapRkaRingkasanSkpdQuery
): Promise<LapRkaRingkasanSkpd> => {
	return await resolveOrThrow(async () => {
		const { rkaSkpdId, skpdId, jadwalId } = query;

		const { rkaSkpd, subKegiatanList } = await fetchRingkasanData(query);

		const isPerubahan = rkaSkpd.jadwal?.isPerubahan === 1;

		const { sumSebelum, sumSesudah, allCodesSet, akunLookup } = await accumulateRingkasan(
			rkaSkpd,
			rkaSkpdId,
			skpdId,
			jadwalId,
			subKegiatanList,
			isPerubahan
		);

		const ringkasanList = buildRingkasanList(sumSebelum, sumSesudah, allCodesSet, akunLookup);
		const signatures = resolveLaporanSignatures(rkaSkpd);

		return {
			ringkasanList,
			rkaSkpd: {
				id: rkaSkpd.id,
				kodeSkpd: subKegiatanList[0].kodeSkpd,
				namaSkpd: subKegiatanList[0].namaSkpd,
				batasanPagu: rkaSkpd.batasanPagu,
				pagu: rkaSkpd.pagu ?? 0,
				paguMurni: rkaSkpd.paguMurni ?? 0
			},
			namaDaerah: rkaSkpd.daerah.namaDaerah?.replace('Kab. ', 'Kabupaten ') || '',
			kepalaSkpd: signatures.kepalaSkpd,
			anggotaTapd: signatures.anggotaTapd,
			rkaJadwal: {
				id: rkaSkpd.jadwal.id,
				namaSubTahap: rkaSkpd.jadwal.namaSubTahap,
				isPerubahan: rkaSkpd.jadwal.isPerubahan,
				tahun: rkaSkpd.jadwal.tahun,
				waktuMulai: rkaSkpd.jadwal.waktuMulai,
				waktuSelesai: rkaSkpd.jadwal.waktuSelesai
			}
		};
	});
};
