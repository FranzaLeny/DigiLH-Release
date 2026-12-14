import {
	_default,
	array,
	boolean,
	e164,
	email,
	file,
	type input,
	iso,
	maxLength,
	mime,
	minLength,
	nullable,
	nullish,
	number,
	object,
	optional,
	type output,
	partial,
	pipe,
	refine,
	string,
	transform,
	trim,
	union
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

const phoneSchema = pipe(
	string(messages.string).check(trim(), minLength(1, messages.require)),
	transform((v) => {
		const cleaned = v.replace(/\D/g, '');
		let normalized: string;
		if (cleaned.startsWith('0')) normalized = `+62${cleaned.slice(1)}`;
		else if (cleaned.startsWith('62')) normalized = `+${cleaned}`;
		else normalized = `+${cleaned}`;
		return normalized;
	})
).check(e164(messages.e164), maxLength(31, messages.maxLength(31)));

const FileMetaSchema = object({
	name: string(messages.string).check(trim(), minLength(1, messages.require)),
	type: string(messages.string).check(trim(), minLength(1, messages.require)),
	url: string(messages.string).check(trim(), minLength(1, messages.require)),
	id: string(messages.string).check(trim(), minLength(1, messages.require)),
	size: number()
});

const FileScheme = file(messages.file).check(
	mime(['image/png', 'image/jpeg', 'image/jpg', 'image/webp'], { error: 'Harus berupa gambar' })
);

const ImagesSchema = array(
	object({
		file: union([FileMetaSchema, FileScheme]),
		id: string(messages.string).check(trim(), minLength(1, messages.require)),
		preview: optional(string(messages.string).check(trim(), minLength(1, messages.require)))
	})
).check(maxLength(4, 'Maksimal 4 gambar'));

const PengaduanFields = {
	namaPelapor: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	emailPelapor: string(messages.string).check(
		trim(),
		email(messages.email),
		minLength(1, messages.require)
	),
	teleponPelapor: phoneSchema,
	noWaPelapor: nullish(phoneSchema),
	alamatPelapor: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	desaPelapor: string(messages.string).check(trim(), minLength(1, messages.require)),
	kecamatanPelapor: string(messages.string).check(trim(), minLength(1, messages.require)),
	kabupatenPelapor: string(messages.string).check(trim(), minLength(1, messages.require)),
	provinsiPelapor: string(messages.string).check(trim(), minLength(1, messages.require)),

	namaPenerima: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	jabatanPenerima: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	nipPenerima: nullable(asnNipSchema),

	waktuKejadian: iso.time(messages.isoTime),
	tanggalKejadian: iso.date(messages.isoDate),
	lokasi: string(messages.string).check(trim(), minLength(1, messages.require)),
	latitude: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	longitude: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	buktiKejadian: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),

	sumberPencemaran: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	jenisKegiatan: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	desaPencemaran: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	kecamatanPencemaran: nullable(
		string(messages.string).check(trim(), minLength(1, messages.require))
	),
	kabupatenPencemaran: nullable(
		string(messages.string).check(trim(), minLength(1, messages.require))
	),
	provinsiPencemaran: nullable(
		string(messages.string).check(trim(), minLength(1, messages.require))
	),
	mediaLingkungan: string(messages.string).check(trim(), minLength(1, messages.require)),

	keteranganPengaduanSebelumnya: nullable(
		string(messages.string).check(trim(), minLength(1, messages.require))
	),
	dampak: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),

	hubunganPelapor: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	alamatTerlapor: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
	teleponTerlapor: nullable(phoneSchema),

	harapanTindakan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	)
};

export const PengaduanCreateSchema = object({
	...PengaduanFields,
	namaPenerima: _default(PengaduanFields.namaPenerima, null),
	jabatanPenerima: _default(PengaduanFields.jabatanPenerima, null),
	nipPenerima: _default(PengaduanFields.nipPenerima, null),
	buktiKejadian: _default(PengaduanFields.buktiKejadian, null),
	sumberPencemaran: _default(PengaduanFields.sumberPencemaran, null),
	jenisKegiatan: _default(PengaduanFields.jenisKegiatan, null),
	desaPencemaran: _default(PengaduanFields.desaPencemaran, null),
	kecamatanPencemaran: _default(PengaduanFields.kecamatanPencemaran, null),
	kabupatenPencemaran: _default(PengaduanFields.kabupatenPencemaran, null),
	provinsiPencemaran: _default(PengaduanFields.provinsiPencemaran, null),
	keteranganPengaduanSebelumnya: _default(PengaduanFields.keteranganPengaduanSebelumnya, null),
	hubunganPelapor: _default(PengaduanFields.hubunganPelapor, null),
	alamatTerlapor: _default(PengaduanFields.alamatTerlapor, null),
	teleponTerlapor: _default(PengaduanFields.teleponTerlapor, null),
	harapanTindakan: _default(PengaduanFields.harapanTindakan, null),
	images: ImagesSchema,
	isConfirmed: boolean().check(
		refine((val: boolean) => val === true, 'Anda harus menyetujui pernyataan ini')
	)
});

export const PengaduanUpdateSchema = partial(
	object({
		...PengaduanFields,
		jenisTindakan: PengaduanFields.jenisKegiatan,
		waktuTindakan: nullable(iso.time(messages.isoTime)),
		tanggalTindakan: nullable(iso.date(messages.isoDate)),
		uraianTindakan: nullable(string(messages.string).check(trim(), minLength(1, messages.require))),
		images: ImagesSchema
	})
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export type InputCreateSchema = input<typeof PengaduanCreateSchema>;
export type OutputCreateSchema = output<typeof PengaduanCreateSchema>;
export type InputUpdateSchema = input<typeof PengaduanUpdateSchema>;
export type OutputUpdateSchema = output<typeof PengaduanUpdateSchema>;
