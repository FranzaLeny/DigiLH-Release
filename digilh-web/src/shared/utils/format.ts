import {
	WC_BULAN,
	WC_KLASIFIKASI,
	WC_KODE,
	WC_NO,
	WC_SIFAT,
	WC_SKPD,
	WC_TAHUN
} from '../constants/surat';
import { romanize } from './number';

export type ResolveNomorSuratPreviewParams = {
	template?: string | null;
	penomoranTemplate?: string | null;
	fallbackTemplate?: string | null;
	tanggal?: string | null;
	sifat?: string | null;
	klasifikasiKode?: string | null;
	kode?: string | null;
	kodeSkpd?: string | null;
	noUrut?: number | string | null;
	noPlaceholder?: string;
};

export const resolveNomorSuratPreview = (params: ResolveNomorSuratPreviewParams): string => {
	const {
		template,
		penomoranTemplate,
		fallbackTemplate,
		tanggal,
		sifat,
		klasifikasiKode,
		kode,
		kodeSkpd,
		noUrut,
		noPlaceholder = WC_NO
	} = params;

	const source = template?.trim() || penomoranTemplate?.trim() || fallbackTemplate?.trim() || '';
	const hasValidNoUrut =
		noUrut !== null && noUrut !== undefined && String(noUrut).trim() !== '' && String(noUrut) !== '0';

	if (!source) {
		return hasValidNoUrut ? String(noUrut) : '';
	}

	const [tahunStr, bulanStr] = tanggal ? tanggal.split('-') : [];
	const romanMonth = resolveRomanMonth(bulanStr);
	const yearStr = resolveYear(tahunStr);

	const replaced = source
		.replaceAll(WC_SIFAT, sifat?.trim() || WC_SIFAT)
		.replaceAll(WC_KLASIFIKASI, klasifikasiKode?.trim() || WC_KLASIFIKASI)
		.replaceAll(WC_KODE, kode?.trim() || WC_KODE)
		.replaceAll(WC_SKPD, kodeSkpd?.trim() || WC_SKPD)
		.replaceAll(WC_BULAN, romanMonth)
		.replaceAll(WC_TAHUN, yearStr);

	const noReplacement = hasValidNoUrut ? String(noUrut) : noPlaceholder;
	return replaced.includes(WC_NO) ? replaced.replaceAll(WC_NO, noReplacement) : replaced;
};

const resolveRomanMonth = (bulan?: number | string | null): string => {
	if (bulan === null || bulan === undefined || String(bulan).trim() === '') {
		return WC_BULAN;
	}
	const roman = romanize(bulan);
	return typeof roman === 'string' && roman.length > 0 ? roman : WC_BULAN;
};

const resolveYear = (tahun?: number | string | null): string => {
	if (tahun === null || tahun === undefined || String(tahun).trim() === '') {
		return WC_TAHUN;
	}
	return String(tahun).trim();
};

export const formatPangkat = (
	item?: {
		pangkat?: string | null;
		golongan?: string | null;
		ruang?: string | null;
		keterangan?: string | null;
	} | null,
	includeKeterangan?: boolean
): string => {
	if (item?.pangkat && item?.golongan && item?.ruang) {
		const pangkat = `${item.pangkat}, ${item.golongan}/${item.ruang}`;

		return pangkat;
	} else if (includeKeterangan && item?.keterangan) {
		return item?.golongan?.trim()?.toUpperCase()
			? `${item?.golongan?.trim()?.toUpperCase()} (${item?.keterangan})`
			: item?.keterangan;
	} else if (item?.golongan?.trim()) {
		return `Golongan ${item?.golongan?.trim()?.toUpperCase()}`;
	} else {
		return '';
	}
};

export const formatJenisKelamin = (item?: 'L' | 'P' | null | undefined) => {
	switch (item) {
		case 'L':
			return 'Laki-laki';
		case 'P':
			return 'Perempuan';
		default:
			return '';
	}
};

export const joinTeks = (...args: (string | null | undefined)[]) => {
	return args.filter((item) => !!item && !!item.trim()).join(' ');
};

export const joinArrayString = (args?: (string | null | undefined)[] | null) =>
	args ? joinTeks(...args) : '';

export const formatEselon = (eselon: number | null | undefined) => {
	switch (eselon) {
		case 1:
			return 'Eselon I';
		case 2:
			return 'Eselon II';
		case 3:
			return 'Eselon III';
		case 4:
			return 'Eselon IV';
		case 5:
			return 'Non Eselon';
		case 6:
			return 'Non Eselon';
		default:
			return '';
	}
};

type FormatTingkatPdOpts = {
	pangkat?: string | null | { golongan?: string | null };
	eselon?: number | null;
	jenisPegawai?: string;
	isKeterangan?: boolean;
};

export const formatTingkatPd = (params?: FormatTingkatPdOpts) => {
	const SUFFIX_P3K = ` (P3K)`;
	if (params === null || params === undefined) return '';
	const { pangkat, eselon, jenisPegawai, isKeterangan } = params;

	let keterangan = formatEselon(eselon || 0);

	if (eselon && pangkat && eselon > 4) {
		const golongan =
			typeof pangkat === 'string' ? pangkat.split('-').at(2)?.trim() : pangkat?.golongan?.trim();
		if (jenisPegawai === 'NON_ASN') {
			keterangan = '';
		} else if (golongan) {
			if (jenisPegawai === 'PPPK' && isKeterangan) {
				keterangan += ` / Gol. ${golongan}${SUFFIX_P3K}`;
			} else if (jenisPegawai === 'PNS') {
				keterangan += ` / Gol. ${golongan}`;
			}
		}
	}

	return keterangan;
};
