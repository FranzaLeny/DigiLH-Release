import { format, isValid, parse } from 'date-fns';

type NipInfo = {
	tanggalLahir: string | null;
	tanggalAsn: string | null;
	jenisKelamin: 'L' | 'P' | null;
};

export const REGEX_NIP_PNS = /^\d{8}\d{6}[12]\d{3}$/;
export const REGEX_NI_PPPK = /^\d{8}\d{4}\d{2}[12]\d{3}$/;

export const parseNip = (nip: string, isPns = true): NipInfo => {
	const valid = isPns ? REGEX_NIP_PNS.test(nip) : REGEX_NI_PPPK.test(nip);

	if (!valid) {
		return { tanggalLahir: null, tanggalAsn: null, jenisKelamin: null };
	}

	try {
		const genderDigit = Number(nip[14]);
		const tanggalLahirStr = nip.slice(0, 8);
		const tahunAsnStr = nip.slice(8, 12);
		const bulanAsnStr = isPns ? nip.slice(12, 14) : '01';

		const birthDate = parse(tanggalLahirStr, 'yyyyMMdd', new Date());
		const asnDate = parse(`${tahunAsnStr}${bulanAsnStr}01`, 'yyyyMMdd', new Date());

		return {
			tanggalLahir: isValid(birthDate) ? format(birthDate, 'yyyy-MM-dd') : null,
			tanggalAsn: isValid(asnDate) ? format(asnDate, 'yyyy-MM-dd') : null,
			jenisKelamin: genderDigit === 2 ? 'P' : genderDigit === 1 ? 'L' : null
		};
	} catch {
		return { tanggalLahir: null, tanggalAsn: null, jenisKelamin: null };
	}
};

export function detectJenisNip(
	rawNip?: string | null,
	withInvalid: boolean = false
): 'NIP' | 'NIPPPK' | 'INVALID' {
	const digits = rawNip?.replace(/\D/g, '') || '';

	// Pastikan 18 digit & digit ke-15 adalah 1 (pria) atau 2 (wanita)
	if (!/^\d{14}[12]\d{3}$/.test(digits)) {
		return withInvalid ? 'INVALID' : 'NIP';
	}

	// Ambil digit ke-13 dan ke-14 (index 12 dan 13)
	const kodeTengah = Number(digits.slice(12, 14));

	// Bulan pengangkatan PNS selalu 01 - 12
	if (kodeTengah >= 1 && kodeTengah <= 12) {
		return 'NIP';
	}

	// Kode formasi PPPK umumnya 21 ke atas (atau > 12)
	if (kodeTengah >= 21) {
		return 'NIPPPK';
	}

	return withInvalid ? 'INVALID' : 'NIP';
}

export const formatNip = (nip?: string | null, prefix?: string) => {
	const cleanDigits = nip?.replace(/\D/g, '');
	if (prefix?.toLocaleLowerCase()?.startsWith('nip') && cleanDigits) {
		const newPrefix = detectJenisNip(cleanDigits, true);
		return newPrefix !== 'INVALID' ? `${newPrefix} ${cleanDigits}`?.trim() : cleanDigits;
	}
	return cleanDigits || '';
};
