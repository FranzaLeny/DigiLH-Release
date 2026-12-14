import {
	WC_BULAN,
	WC_BULAN_ROMAWI,
	WC_KLASIFIKASI,
	WC_KODE_JENIS_NASKAH,
	WC_KODE_SKPD,
	WC_NO,
	WC_SIFAT,
	WC_TAHUN
} from '../constants/surat';
import { romanize } from './number';

type TemplateNomor = {
	prefix: string;
	klasifikasiKode: string;
	skpdSingkatan: string;
	bulan: number | string;
	tahun: number | string;
	noUrut?: number | string;
};

const ROMAN_MONTH_REGEX = /^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$/i;
const YEAR_4_REGEX = /^\d{4}$/;
const PREFIX_REGEX = /^[A-Z]{1,4}$/i;
const ROMAN_YEAR_SEGMENT_REGEX = /\/(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)\/(\d{4})(?=\/|$)/i;
const WILDCARD_TOKEN_REGEX =
	/\{(sifat|klasifikasi|kodeSkpd|kodeJenisNaskah|bulanRomawi|bulan|tahun)\}/;

export const formatNomorSurat = (templateNomor: TemplateNomor) => {
	return [
		templateNomor.prefix,
		templateNomor.klasifikasiKode,
		templateNomor.skpdSingkatan,
		templateNomor.noUrut || WC_NO,
		romanize(templateNomor.bulan),
		templateNomor.tahun
	].join('/');
};

export const splitFormatNomorSurat = (noTemplate: string) => {
	const [prefix, klasifikasiKode, skpdSingkatan, noUrut, bulan, tahun] = noTemplate.split('/');
	return { prefix, klasifikasiKode, skpdSingkatan, noUrut, bulan, tahun };
};

export type SyncNomorSuratParams = {
	currentTemplate?: string | null;
	penomoranTemplate?: string | null;
	prefix?: string | null;
	klasifikasiKode?: string | null;
	skpdSingkatan?: string | null;
	jenisNaskahKode?: string | null;
	bulan?: number | string | null;
	tahun?: number | string | null;
	noUrut?: string;
};

export const syncNomorSuratTemplate = (params: SyncNomorSuratParams): string | null => {
	const {
		currentTemplate,
		penomoranTemplate,
		prefix,
		klasifikasiKode,
		skpdSingkatan,
		jenisNaskahKode,
		bulan,
		tahun,
		noUrut = WC_NO
	} = params;

	if (!bulan || !tahun) return currentTemplate ?? null;

	const cleanCurrent = currentTemplate?.trim() || '';
	const cleanPenomoran = penomoranTemplate?.trim() || '';
	const source = cleanCurrent || cleanPenomoran;
	const romanMonth = String(romanize(bulan));
	const paddedMonth = String(bulan).padStart(2, '0');
	const yearStr = String(tahun);

	// 1. Jika belum ada template sama sekali, gunakan formatNomorSurat bila komponen utama lengkap
	if (!source) {
		if (!klasifikasiKode || !skpdSingkatan) return null;
		return formatNomorSurat({
			prefix: prefix || 'B',
			klasifikasiKode,
			skpdSingkatan,
			bulan,
			tahun,
			noUrut
		});
	}

	// 2. Jika source mengandung wildcard ({sifat}, {klasifikasi}, {kodeSkpd}, {kodeJenisNaskah}, {bulanRomawi}, {bulan}, {tahun})
	if (WILDCARD_TOKEN_REGEX.test(source)) {
		if (!klasifikasiKode && source.includes(WC_KLASIFIKASI)) return cleanCurrent || null;
		let replaced = source
			.replaceAll(WC_SIFAT, prefix || 'B')
			.replaceAll(WC_KLASIFIKASI, klasifikasiKode || WC_KLASIFIKASI)
			.replaceAll(WC_KODE_SKPD, skpdSingkatan || WC_KODE_SKPD)
			.replaceAll(WC_KODE_JENIS_NASKAH, jenisNaskahKode || WC_KODE_JENIS_NASKAH)
			.replaceAll(WC_BULAN_ROMAWI, romanMonth)
			.replaceAll(WC_BULAN, paddedMonth)
			.replaceAll(WC_TAHUN, yearStr);

		if (prefix) {
			const segments = replaced.split('/');
			if (segments.length > 1 && PREFIX_REGEX.test(segments[0])) {
				segments[0] = prefix;
				replaced = segments.join('/');
			}
		}
		return replaced;
	}

	// 3. Jika formatnya sesuai formatNomorSurat (6 segmen: prefix/klasifikasi/skpd/{nomor}/ROMAN/YYYY)
	const parts = source.split('/');
	const isStandardFormatNomorSurat =
		parts.length === 6 &&
		PREFIX_REGEX.test(parts[0]) &&
		parts[3] === noUrut &&
		ROMAN_MONTH_REGEX.test(parts[4]) &&
		YEAR_4_REGEX.test(parts[5]);

	if (isStandardFormatNomorSurat) {
		return formatNomorSurat({
			prefix: prefix || parts[0] || 'B',
			klasifikasiKode: klasifikasiKode || parts[1],
			skpdSingkatan: skpdSingkatan || parts[2],
			noUrut: parts[3] || noUrut,
			bulan,
			tahun
		});
	}

	// 4. Jika urutannya berbeda namun memiliki segmen bulan Romawi dan tahun (misal ***/IV/2026)
	if (ROMAN_YEAR_SEGMENT_REGEX.test(source)) {
		return source.replace(ROMAN_YEAR_SEGMENT_REGEX, `/${romanMonth}/${yearStr}`);
	}

	// 5. Format tidak dikenali (input kustom user) -> abaikan
	return cleanCurrent || null;
};

export const fillNomorSurat = (
	noTemplate?: string | null,
	noUrut?: number | string | null,
	prefix?: string
) => {
	if (!noTemplate) return '';
	return noTemplate.replace(prefix || WC_NO, noUrut ? noUrut.toString() : '... ...');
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
