import {
	boolean,
	coerce,
	type input,
	maxLength,
	minLength,
	nullable,
	number,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const DokumenPublikParamSchema = object({ id: uuidv7(messages.uuid) });

export const DokumenPublikFields = {
	kategoriId: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		uuidv7(messages.uuid)
	),
	judul: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	nomorDokumen: optional(
		nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127))))
	),
	tahun: union([
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(15, messages.maxLength(15))
		),
		number(messages.int32).check(refine((v) => v > 0, messages.require))
	]),
	deskripsi: optional(nullable(string(messages.string).check(trim()))),
	fileUrl: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	fileTipe: optional(
		nullable(string(messages.string).check(trim(), maxLength(31, messages.maxLength(31))))
	),
	fileUkuran: optional(
		nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63))))
	),
	fileSizeBytes: optional(nullable(coerce.number())),
	apakahUnggulan: optional(boolean())
};

export const DokumenPublikCreateSchema = object(DokumenPublikFields);

export const DokumenPublikUpdateSchema = partial(object(DokumenPublikFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof DokumenPublikCreateSchema>;
export type OutputCreateSchema = output<typeof DokumenPublikCreateSchema>;

export type InputUpdateSchema = input<typeof DokumenPublikUpdateSchema>;
export type OutputUpdateSchema = output<typeof DokumenPublikUpdateSchema>;

export const KategoriDokumenFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	deskripsi: optional(nullable(string(messages.string).check(trim(), maxLength(255)))),
	urutan: optional(number()),
	status: optional(number())
};

export const KategoriDokumenCreateSchema = object(KategoriDokumenFields);

export const KategoriDokumenUpdateSchema = partial(object(KategoriDokumenFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputKategoriCreateSchema = input<typeof KategoriDokumenCreateSchema>;
export type OutputKategoriCreateSchema = output<typeof KategoriDokumenCreateSchema>;
