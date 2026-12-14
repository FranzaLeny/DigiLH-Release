import {
	_default,
	array,
	coerce,
	enum as enum_,
	extend,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	optional,
	partial,
	pick,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { asnNipSchema, OffsetSchema, statusSchema } from '@/core/validators/zod';

export const PegawaiParamSchema = strictObject({ id: uuidv7() });

export const PegawaiQuerySchema = strictObject({
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	isTtd: optional(coerce.number().check(int32(), nonnegative()))
});

export const PaginationSchema = extend(OffsetSchema, PegawaiQuerySchema.shape);

export const PegawaiCountSchema = pick(PaginationSchema, {
	search: true,
	status: true,
	skpdId: true,
	isTtd: true
});

const PegawaiFields = {
	instansi: string().check(trim(), minLength(1), maxLength(255)),
	nama: string().check(trim(), minLength(1), maxLength(63)),
	namaTanpaGelar: string().check(trim(), minLength(1), maxLength(63)),
	jenisPegawai: enum_(['PNS', 'PPPK', 'NON_ASN'], 'Jenis pegawai tidak valid'),
	jenisKelamin: enum_(['L', 'P'], 'Jenis kelamin tidak valid'),
	skpdId: uuidv7(),
	namaSkpd: string().check(trim(), minLength(1), maxLength(255)),
	tempatLahir: nullish(string().check(trim(), minLength(1), maxLength(63))),
	tanggalLahir: nullish(iso.date()),
	kodePangkatGolongan: nullish(string().check(trim(), minLength(1), maxLength(15))),
	nik: nullish(string().check(trim(), minLength(1), maxLength(31))),
	nip: nullish(asnNipSchema),
	gelarDepan: nullish(string().check(trim(), minLength(1), maxLength(31))),
	gelarBelakang: nullish(string().check(trim(), minLength(1), maxLength(31))),
	eselon: nullish(int32()),
	jabatan: nullish(string().check(trim(), minLength(1), maxLength(127))),
	tanggalAsn: nullish(iso.date()),
	alamat: nullish(string().check(trim(), minLength(1), maxLength(255))),
	isTtd: int32().check(nonnegative()),
	isAsn: int32().check(nonnegative())
};

export const PegawaiCreateSchema = strictObject({
	...PegawaiFields,
	kodePangkatGolongan: _default(PegawaiFields.kodePangkatGolongan, null),
	nik: _default(PegawaiFields.nik, null),
	nip: _default(PegawaiFields.nip, null),
	gelarDepan: _default(PegawaiFields.gelarDepan, null),
	gelarBelakang: _default(PegawaiFields.gelarBelakang, null),
	eselon: _default(PegawaiFields.eselon, null),
	jabatan: _default(PegawaiFields.jabatan, null),
	tanggalAsn: _default(PegawaiFields.tanggalAsn, null),
	alamat: _default(PegawaiFields.alamat, null),
	tanggalLahir: _default(PegawaiFields.tanggalLahir, null),
	isTtd: _default(PegawaiFields.isTtd, 0),
	tempatLahir: _default(PegawaiFields.tempatLahir, null),
	isAsn: _default(PegawaiFields.isAsn, 1)
});

export const PegawaiUpdateSchema = partial(
	strictObject({ ...PegawaiFields, status: statusSchema })
).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		const hasStatus = data.status !== undefined;

		const hasOtherField = Object.entries(data).some(
			([key, value]) => key !== 'status' && value !== undefined
		);

		if (hasStatus && hasOtherField) {
			ctx.addIssue({
				code: 'custom',
				message: 'Pembaruan status tidak boleh digabung dengan bidang lain'
			});
		}
	})
);
