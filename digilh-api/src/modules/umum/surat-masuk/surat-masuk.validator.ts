import { iso } from 'zod';
import {
	_default,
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

import { getCurrentYear } from '@core/utils/date';
import { OffsetSchema, statusSchema } from '@/core/validators/zod';

export const SuratMasukParamSchema = strictObject({ id: uuidv7() });

const SuratMasukQuerySchema = strictObject({
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	pegawaiId: optional(uuidv7()),
	sifat: optional(string().check(trim(), minLength(1), maxLength(63))),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	tanggalMulai: optional(iso.date()),
	tanggalAkhir: optional(iso.date())
});

export const PaginationSchema = extend(OffsetSchema, SuratMasukQuerySchema.shape);

export const SuratMasukCountSchema = pick(PaginationSchema, {
	search: true,
	skpdId: true,
	penomoranId: true,
	pegawaiId: true,
	sifat: true,
	status: true,
	tahun: true,
	tanggalMulai: true,
	tanggalAkhir: true
});

export const SuratMasukAgendaQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(1))])),
	tanggalMulai: optional(iso.date()),
	tanggalAkhir: optional(iso.date())
});

const SuratMasukFields = {
	skpdId: uuidv7(),
	namaSkpd: string().check(trim(), minLength(1), maxLength(255)),
	penomoranId: uuidv7(),
	noBerkas: nullish(string().check(trim(), minLength(1), maxLength(63))),
	pengirim: string().check(trim(), minLength(1), maxLength(255)),
	tanggalSurat: iso.date(),
	noSurat: string().check(trim(), minLength(1), maxLength(127)),
	perihal: string().check(trim(), minLength(1), maxLength(511)),
	noPetunjuk: nullish(string().check(trim(), minLength(1), maxLength(63))),
	noPaket: nullish(string().check(trim(), minLength(1), maxLength(63))),
	sifat: string().check(trim(), minLength(1), maxLength(63)),
	tanggalTerima: iso.date(),
	pegawaiId: nullish(uuidv7()),
	namaPenerima: nullish(string().check(trim(), minLength(1), maxLength(127)))
};

export const SuratMasukCreateSchema = strictObject({
	...SuratMasukFields,
	noBerkas: _default(SuratMasukFields.noBerkas, null),
	noPetunjuk: _default(SuratMasukFields.noPetunjuk, null),
	noPaket: _default(SuratMasukFields.noPaket, null),
	pegawaiId: _default(SuratMasukFields.pegawaiId, null),
	namaPenerima: _default(SuratMasukFields.namaPenerima, null)
}).check(
	superRefine((data, ctx) => {
		if (data.tanggalSurat > data.tanggalTerima) {
			ctx.addIssue({
				code: 'custom',
				path: ['tanggalSurat'],
				message: 'Tanggal surat tidak boleh melebihi tanggal terima'
			});
		}
		if (!data.pegawaiId && !data.namaPenerima) {
			ctx.addIssue({
				code: 'custom',
				path: ['namaPenerima'],
				message: 'Nama penerima wajib diisi bila pegawai tidak dipilih'
			});
		}
	})
);

export const SuratMasukUpdateSchema = partial(strictObject(SuratMasukFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'),
	superRefine((data, ctx) => {
		if (data.tanggalSurat && data.tanggalTerima && data.tanggalSurat > data.tanggalTerima) {
			ctx.addIssue({
				code: 'custom',
				path: ['tanggalSurat'],
				message: 'Tanggal surat tidak boleh melebihi tanggal terima'
			});
		}
	})
);
