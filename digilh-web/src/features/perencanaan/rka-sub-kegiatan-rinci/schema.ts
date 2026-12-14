import {
	boolean as bool,
	maximum,
	maxLength,
	minimum,
	minLength,
	nonnegative,
	nullish,
	number,
	optional,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';
import { OBJEK_BELANJA_MAP } from './constants';
import type { JenisBl } from './types';

const cleanOptionalString = string().check(trim(), maxLength(511, messages.maxLength(511)));

export const buildRkaSubGiatRinciSchema = (options?: { allowZeroVolume?: boolean }) => {
	const allowZeroVolume = options?.allowZeroVolume ?? false;

	return strictObject({
		jenisBl: string(messages.require).check(
			trim(),
			minLength(1, messages.require),
			refine((val) => val in OBJEK_BELANJA_MAP, 'Objek belanja tidak valid')
		),
		akunId: uuidv7('Rekening / Akun wajib dipilih'),
		kelompokId: uuidv7('Kelompok belanja wajib dipilih'),
		keteranganId: uuidv7('Keterangan wajib dipilih'),
		rkaSubGiatDanaId: uuidv7('Sumber dana wajib dipilih'),
		tipeStandarHarga: optional(nullish(string().check(trim()))),
		standarHargaId: optional(nullish(string())),
		hargaSatuan: number(messages.number).check(nonnegative(messages.nonnegative)),
		isPajak: bool(),
		sipdId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdUnikId: nullish(string()),
		sipdAkunId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdDanaId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdStandarHargaId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdBltId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdJenisUsulId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdStandarNfsId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		sipdUsulanId: nullish(number(messages.number).check(nonnegative(messages.nonnegative))),
		pajak: number(messages.number).check(minimum(0, 'Minimal 0%'), maximum(100, 'Maksimal 100%')),
		lokusAkunTeks: optional(nullish(cleanOptionalString)),
		vol1: number(messages.number).check(nonnegative(messages.nonnegative)),
		sat1: optional(nullish(string().check(trim(), maxLength(63, messages.maxLength(63))))),
		vol2: optional(nullish(number(messages.number).check(nonnegative(messages.nonnegative)))),
		sat2: optional(nullish(string().check(trim(), maxLength(63, messages.maxLength(63))))),
		vol3: optional(nullish(number(messages.number).check(nonnegative(messages.nonnegative)))),
		sat3: optional(nullish(string().check(trim(), maxLength(63, messages.maxLength(63))))),
		vol4: optional(nullish(number(messages.number).check(nonnegative(messages.nonnegative)))),
		sat4: optional(nullish(string().check(trim(), maxLength(63, messages.maxLength(63)))))
	}).check(
		superRefine((data, ctx) => {
			const config = OBJEK_BELANJA_MAP[data.jenisBl as JenisBl];
			if (config?.requiresStandarHarga) {
				if (!data.standarHargaId) {
					ctx.addIssue({
						code: 'custom',
						message: 'Komponen standar harga wajib dipilih untuk objek belanja ini',
						path: ['standarHargaId']
					});
				}
			} else if (!allowZeroVolume && data.hargaSatuan <= 0) {
				ctx.addIssue({
					code: 'custom',
					message: 'Harga satuan harus lebih dari 0',
					path: ['hargaSatuan']
				});
			}

			if (data.vol1 === 0) {
				if (!allowZeroVolume) {
					ctx.addIssue({ code: 'custom', message: 'Volume 1 harus lebih dari 0', path: ['vol1'] });
				}
				if (
					(data.vol2 && data.vol2 > 0) ||
					(data.vol3 && data.vol3 > 0) ||
					(data.vol4 && data.vol4 > 0) ||
					data.sat2 ||
					data.sat3 ||
					data.sat4
				) {
					ctx.addIssue({
						code: 'custom',
						message: 'Volume dan satuan tingkat 2-4 tidak boleh diisi jika volume 1 bernilai 0',
						path: ['vol1']
					});
				}
			} else {
				if (!data.sat1) {
					ctx.addIssue({ code: 'custom', message: 'Satuan 1 wajib diisi', path: ['sat1'] });
				}

				const pairs: Array<[number, number | null | undefined, string | null | undefined]> = [
					[2, data.vol2, data.sat2],
					[3, data.vol3, data.sat3],
					[4, data.vol4, data.sat4]
				];
				for (const [idx, vol, sat] of pairs) {
					const hasVol = vol !== undefined && vol !== null && vol > 0;
					const hasSat = Boolean(sat && sat.trim().length > 0);
					if (hasVol && !hasSat) {
						ctx.addIssue({
							code: 'custom',
							message: `Satuan ${idx} wajib diisi jika volume ${idx} diisi`,
							path: [`sat${idx}`]
						});
					}
					if (hasSat && !hasVol) {
						ctx.addIssue({
							code: 'custom',
							message: `Volume ${idx} harus lebih dari 0 jika satuan ${idx} diisi`,
							path: [`vol${idx}`]
						});
					}
				}
			}
		})
	);
};

export type RkaSubGiatRinciFormInput = {
	jenisBl: string;
	akunId: string;
	kelompokId: string;
	keteranganId: string;
	rkaSubGiatDanaId: string;
	tipeStandarHarga?: string | null;
	standarHargaId?: string | null;
	hargaSatuan: number;
	isPajak: boolean;
	pajak: number;
	sipdId?: number | null;
	sipdUnikId?: string | null;
	sipdAkunId?: number | null;
	sipdDanaId?: number | null;
	sipdStandarHargaId?: number | null;
	sipdBltId?: number | null;
	sipdJenisUsulId?: number | null;
	sipdStandarNfsId?: number | null;
	sipdUsulanId?: number | null;

	lokusAkunTeks?: string | null;
	vol1: number;
	sat1?: string | null;
	vol2?: number | null;
	sat2?: string | null;
	vol3?: number | null;
	sat3?: string | null;
	vol4?: number | null;
	sat4?: string | null;
};

export const KelompokFormSchema = strictObject({
	nama: string(messages.require).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	isPaket: string(messages.require).check(
		refine((val) => val === '0' || val === '1', 'Pilih jenis pengelompokan')
	),
	namaJenisBarjas: optional(
		nullish(string().check(trim(), maxLength(255, messages.maxLength(255))))
	),
	namaMetodeBarjas: optional(
		nullish(string().check(trim(), maxLength(255, messages.maxLength(255))))
	)
});

export type KelompokFormInput = {
	nama: string;
	isPaket: string;
	namaJenisBarjas?: string | null;
	namaMetodeBarjas?: string | null;
};

export const KeteranganFormSchema = strictObject({
	nama: string(messages.require).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	)
});

export type KeteranganFormInput = { nama: string };
