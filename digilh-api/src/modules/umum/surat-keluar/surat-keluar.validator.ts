import { iso } from 'zod';
import {
	_default,
	enum as _enum,
	array,
	coerce,
	extend,
	int32,
	maxLength,
	minLength,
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

import { KATEGORI_SURAT_KELUAR } from '@core/constants/surat';
import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const SuratKeluarParamSchema = strictObject({ id: uuidv7() });

const kategoriSuratKeluarSchema = _enum(KATEGORI_SURAT_KELUAR);

const SuratKeluarQuerySchema = strictObject({
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	kategori: optional(
		union([kategoriSuratKeluarSchema, array(kategoriSuratKeluarSchema).check(minLength(2))])
	),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear)
});

export const PaginationSchema = extend(OffsetSchema, SuratKeluarQuerySchema.shape);

export const SuratKeluarCountSchema = pick(PaginationSchema, {
	search: true,
	skpdId: true,
	penomoranId: true,
	kategori: true,
	status: true,
	tahun: true
});

export const SuratKeluarAgendaQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(1))])),
	kategori: optional(kategoriSuratKeluarSchema)
});

const SuratKeluarFields = {
	skpdId: uuidv7(),
	penomoranId: uuidv7(),
	klasifikasiId: uuidv7(),
	kategori: kategoriSuratKeluarSchema,
	namaSkpd: string().check(trim(), minLength(1), maxLength(255)),
	tanggal: iso.date(),
	noTemplate: nullish(string().check(trim(), minLength(1), maxLength(127))),
	tujuan: array(string().check(trim(), minLength(1), maxLength(511))),
	tembusan: array(string().check(trim(), minLength(1), maxLength(511))),
	perihal: string().check(trim(), minLength(1), maxLength(511)),
	isiRingkas: string().check(trim(), minLength(1, 'Isi ringkas tidak boleh kosong'), maxLength(511)),
	sifat: string().check(trim(), minLength(1), maxLength(63)),
	tahun: int32().check(positive()),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(255)))
};

export const SuratKeluarCreateSchema = strictObject({
	...SuratKeluarFields,
	kategori: _default(SuratKeluarFields.kategori, 'SURAT-KELUAR'),
	noTemplate: _default(SuratKeluarFields.noTemplate, null),
	tahun: _default(SuratKeluarFields.tahun, getCurrentYear),
	keterangan: _default(SuratKeluarFields.keterangan, null)
});

export const SuratKeluarUpdateSchema = partial(
	strictObject({ ...SuratKeluarFields, status: statusSchema })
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
