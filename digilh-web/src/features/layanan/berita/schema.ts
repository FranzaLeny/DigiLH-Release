import {
	_default,
	array,
	boolean,
	type input,
	maxLength,
	minLength,
	nullable,
	number,
	object,
	optional,
	type output,
	partial,
	record,
	refine,
	string,
	trim,
	unknown,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const BeritaParamSchema = object({ id: uuidv7(messages.uuid) });

export const BeritaFields = {
	kategoriId: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		uuidv7(messages.uuid)
	),
	judul: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(60, messages.maxLength(60))
	),
	waktuBaca: optional(
		nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63))))
	),
	ringkasan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(170, messages.maxLength(170))
	),
	konten: record(string(), unknown()).check(
		refine((data) => {
			if (!data || typeof data !== 'object') return false;
			const content = (data as { content?: unknown[] }).content;
			return Array.isArray(content) && content.length > 0;
		}, 'Naskah berita tidak boleh kosong')
	),
	tags: optional(
		nullable(array(string(messages.string).check(trim(), minLength(1), maxLength(50))))
	),
	gambarSampul: optional(nullable(string(messages.string).check(trim(), maxLength(511)))),
	captionGambar: optional(nullable(string(messages.string).check(trim(), maxLength(255)))),
	lampiran: optional(nullable(string(messages.string).check(trim(), maxLength(511)))),
	penulis: optional(nullable(string(messages.string).check(trim(), maxLength(127)))),
	apakahHeadline: _default(boolean(), false),
	publishedAt: optional(nullable(string(messages.string).check(trim())))
};

export const BeritaCreateSchema = object(BeritaFields);

export const BeritaUpdateSchema = partial(object(BeritaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof BeritaCreateSchema>;
export type OutputCreateSchema = output<typeof BeritaCreateSchema>;

export type InputUpdateSchema = input<typeof BeritaUpdateSchema>;
export type OutputUpdateSchema = output<typeof BeritaUpdateSchema>;

export const KategoriBeritaFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	deskripsi: string(messages.string).check(trim(), maxLength(255)),
	urutan: optional(number())
};

export const KategoriBeritaCreateSchema = object(KategoriBeritaFields);

export const KategoriBeritaUpdateSchema = partial(object(KategoriBeritaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputKategoriCreateSchema = input<typeof KategoriBeritaCreateSchema>;
export type OutputKategoriCreateSchema = output<typeof KategoriBeritaCreateSchema>;

export const BeritaGenerateAiFields = {
	namaKegiatan: string(messages.string).check(
		trim(),
		minLength(3, messages.minLength(3)),
		maxLength(255, messages.maxLength(255))
	),
	waktuTempat: optional(nullable(string(messages.string).check(trim()))),
	penyelenggara: optional(nullable(string(messages.string).check(trim()))),
	pejabatTokoh: optional(nullable(string(messages.string).check(trim()))),
	tujuanAcara: optional(nullable(string(messages.string).check(trim()))),
	peserta: optional(nullable(string(messages.string).check(trim()))),
	kutipanPimpinan: optional(nullable(string(messages.string).check(trim()))),
	tindakLanjut: optional(nullable(string(messages.string).check(trim()))),
	catatanTambahan: optional(nullable(string(messages.string).check(trim())))
};

export const BeritaGenerateAiSchema = object(BeritaGenerateAiFields);

export type InputBeritaGenerateAiSchema = input<typeof BeritaGenerateAiSchema>;
export type OutputBeritaGenerateAiSchema = output<typeof BeritaGenerateAiSchema>;
