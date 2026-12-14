import {
	_default,
	enum as _enum,
	array,
	coerce,
	extend,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	nullish,
	optional,
	partial,
	pick,
	positive,
	refine,
	strictObject,
	string,
	superRefine,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { KATEGORI_SURAT } from '@/core/constants/surat';
import { OffsetSchema, statusSchema } from '@/core/validators/zod';

const penomoranKategoriSchema = _enum(KATEGORI_SURAT);

export const PenomoranParamSchema = strictObject({ id: uuidv7() });

const PenomoranQuerySchema = strictObject({
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	jenisNaskahId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	kategori: optional(
		union([penomoranKategoriSchema, array(penomoranKategoriSchema).check(minLength(2))])
	)
});

export const PaginationSchema = extend(OffsetSchema, PenomoranQuerySchema.shape);

export const PenomoranCountSchema = pick(PaginationSchema, {
	search: true,
	status: true,
	tahun: true,
	skpdId: true,
	jenisNaskahId: true,
	kategori: true
});

const PenomoranFields = {
	jenisNaskahId: uuidv7(),
	kategori: penomoranKategoriSchema,
	tahun: int32().check(positive()),
	skpdId: uuidv7(),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	nomorUrut: int32().check(nonnegative()),
	deskripsi: nullish(string().check(trim(), minLength(1), maxLength(255))),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	kode: nullish(string().check(trim(), minLength(1), maxLength(63))),
	template: nullish(string().check(trim(), minLength(1), maxLength(127))),
	kodeSkpd: nullish(string().check(trim(), minLength(1), maxLength(63)))
};

export const PenomoranCreateSchema = strictObject({
	...PenomoranFields,
	kategori: _default(PenomoranFields.kategori, 'SURAT-KELUAR'),
	nomorUrut: _default(PenomoranFields.nomorUrut, 0),
	deskripsi: _default(PenomoranFields.deskripsi, null),
	keterangan: _default(PenomoranFields.keterangan, null),
	kode: _default(PenomoranFields.kode, null),
	template: _default(PenomoranFields.template, null),
	kodeSkpd: _default(PenomoranFields.kodeSkpd, null)
});

export const PenomoranUpdateSchema = partial(
	strictObject({ ...PenomoranFields, tanggalTerakhir: nullable(iso.date()), status: statusSchema })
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

export const PenomoranCopySchema = strictObject({
	tahunSumber: int32().check(positive()),
	tahunTujuan: int32().check(positive()),
	skpdId: optional(uuidv7())
}).check(
	refine(
		(data) => data.tahunTujuan > data.tahunSumber,
		'tahunTujuan harus lebih besar dari tahunSumber'
	)
);
