import {
	_default,
	array,
	coerce,
	email,
	extend,
	iso,
	maxLength,
	minLength,
	nullish,
	object,
	partial,
	pick,
	refine,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { asnNipSchema, OffsetSchema, statusSchema } from '@/core/validators/zod';

export const PengaduanParamSchema = object({ id: uuidv7() });

export const PengaduanEmailSchema = partial(
	object({ email: string().check(email(), maxLength(63)) })
);

export const PengaduanSearchSchema = partial(
	extend(OffsetSchema, {
		status: union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	})
);

export const PengaduanCountSchema = pick(PengaduanSearchSchema, { search: true, status: true });

const PelaporFields = {
	namaPelapor: string().check(trim(), minLength(1), maxLength(63)),
	emailPelapor: string().check(email(), maxLength(63)),
	teleponPelapor: string().check(trim(), minLength(1), maxLength(31)),
	noWaPelapor: nullish(string().check(trim(), minLength(1), maxLength(31))),
	alamatPelapor: string().check(trim(), minLength(1), maxLength(255)),
	desaPelapor: string().check(trim(), minLength(1), maxLength(63)),
	kecamatanPelapor: string().check(trim(), minLength(1), maxLength(63)),
	kabupatenPelapor: string().check(trim(), minLength(1), maxLength(63)),
	provinsiPelapor: string().check(trim(), minLength(1), maxLength(63))
};

const LokasiFields = {
	waktuKejadian: iso.time(),
	tanggalKejadian: iso.date(),
	lokasi: string().check(trim(), minLength(1), maxLength(255)),
	latitude: string().check(trim(), minLength(1), maxLength(31)),
	longitude: string().check(trim(), minLength(1), maxLength(31)),
	buktiKejadian: nullish(string().check(trim(), minLength(1), maxLength(511)))
};

const PengaduanBaseFields = {
	...PelaporFields,
	...LokasiFields,
	namaPenerima: nullish(string().check(trim(), minLength(1), maxLength(255))),
	jabatanPenerima: nullish(string().check(trim(), minLength(1), maxLength(255))),
	nipPenerima: nullish(asnNipSchema),

	sumberPencemaran: nullish(string().check(trim(), minLength(1), maxLength(63))),
	desaPencemaran: nullish(string().check(trim(), minLength(1), maxLength(63))),
	kecamatanPencemaran: nullish(string().check(trim(), minLength(1), maxLength(63))),
	kabupatenPencemaran: nullish(string().check(trim(), minLength(1), maxLength(63))),
	provinsiPencemaran: nullish(string().check(trim(), minLength(1), maxLength(63))),
	jenisKegiatan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	mediaLingkungan: string().check(trim(), minLength(1), maxLength(63)),

	keteranganPengaduanSebelumnya: nullish(string().check(trim(), minLength(1), maxLength(511))),
	dampak: string().check(trim(), minLength(1), maxLength(511)),

	hubunganPelapor: nullish(string().check(trim(), minLength(1), maxLength(63))),
	alamatTerlapor: nullish(string().check(trim(), minLength(1), maxLength(255))),
	teleponTerlapor: nullish(string().check(trim(), minLength(1), maxLength(31))),
	harapanTindakan: nullish(string().check(trim(), minLength(1), maxLength(511)))
};

const PengaduanTindakanFields = {
	jenisTindakan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	waktuTindakan: nullish(iso.time()),
	tanggalTindakan: nullish(iso.date()),
	uraianTindakan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	buktiTindakan: nullish(string().check(trim(), minLength(1), maxLength(511)))
};

const PengaduanFields = { ...PengaduanBaseFields, ...PengaduanTindakanFields };

export const PengaduanCreateSchema = object({
	...PengaduanBaseFields,
	namaPenerima: _default(PengaduanBaseFields.namaPenerima, null),
	jabatanPenerima: _default(PengaduanBaseFields.jabatanPenerima, null),
	nipPenerima: _default(PengaduanBaseFields.nipPenerima, null),
	sumberPencemaran: _default(PengaduanBaseFields.sumberPencemaran, null),
	desaPencemaran: _default(PengaduanBaseFields.desaPencemaran, null),
	kecamatanPencemaran: _default(PengaduanBaseFields.kecamatanPencemaran, null),
	kabupatenPencemaran: _default(PengaduanBaseFields.kabupatenPencemaran, null),
	provinsiPencemaran: _default(PengaduanBaseFields.provinsiPencemaran, null),
	jenisKegiatan: _default(PengaduanBaseFields.jenisKegiatan, null),
	keteranganPengaduanSebelumnya: _default(PengaduanBaseFields.keteranganPengaduanSebelumnya, null),
	hubunganPelapor: _default(PengaduanBaseFields.hubunganPelapor, null),
	alamatTerlapor: _default(PengaduanBaseFields.alamatTerlapor, null),
	teleponTerlapor: _default(PengaduanBaseFields.teleponTerlapor, null),
	harapanTindakan: _default(PengaduanBaseFields.harapanTindakan, null)
});

const PengaduanStatusUpdateSchema = object({ status: coerce.number().check(statusSchema) });

export const PengaduanUpdateSchema = union([
	PengaduanStatusUpdateSchema,
	partial(object(PengaduanFields)).check(
		refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
	)
]);

export const PenerimaSchema = object({
	namaPenerima: string().check(trim(), minLength(1), maxLength(255)),
	jabatanPenerima: string().check(trim(), minLength(1), maxLength(255))
});
