import { overwrite, regex, string, trim } from 'zod/mini';

export const REGEX_ASN =
	/^\d{4}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{4}(0[1-9]|1[0-2]|2[1-9])[12]\d{3}$/;

export const asnNipSchema = string().check(
	trim(),
	overwrite((val) => val.replace(/\D/g, '')), // Hapus spasi, titik, atau strip
	regex(REGEX_ASN, {
		error: 'Format NIP PNS atau NI PPPK tidak valid (harus 18 digit sesuai ketentuan BKN)'
	})
);
