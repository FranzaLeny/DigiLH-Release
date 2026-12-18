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

export const SuratPengantarParamSchema = strictObject({ id: uuidv7() });

const SuratPengantarQuerySchema = strictObject({
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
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

export const PaginationSchema = extend(OffsetSchema, SuratPengantarQuerySchema.shape);

export const SuratPengantarCountSchema = pick(PaginationSchema, {
	search: true,
	skpdId: true,
	penomoranId: true,
	sifat: true,
	status: true,
	tahun: true,
	tanggalMulai: true,
	tanggalAkhir: true
});

export const SuratPengantarAgendaQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(1))])),
	tanggalMulai: optional(iso.date()),
	tanggalAkhir: optional(iso.date())
});

const SuratPengantarItemSchema = strictObject({
	nomorUrut: optional(int32().check(positive())),
	uraian: string().check(trim(), minLength(1, 'Uraian naskah/barang wajib diisi'), maxLength(511)),
	banyaknya: string().check(trim(), minLength(1, 'Banyaknya wajib diisi'), maxLength(127)),
	keterangan: _default(nullish(string().check(trim(), minLength(1), maxLength(511))), null)
});

const SuratPengantarFields = {
	skpdId: uuidv7(),
	namaSkpd: string().check(trim(), minLength(1), maxLength(255)),
	penomoranId: uuidv7(),
	klasifikasiId: uuidv7(),
	kopSuratId: nullish(uuidv7()),
	tanggal: iso.date(),
	noTemplate: nullish(string().check(trim(), minLength(1), maxLength(127))),
	sifat: string().check(trim(), minLength(1), maxLength(63)),
	tujuan: array(string().check(trim(), minLength(1), maxLength(511))).check(
		minLength(1, 'Minimal satu tujuan surat wajib diisi')
	),
	tempatTujuan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	tembusan: array(string().check(trim(), minLength(1), maxLength(511))),
	perihal: nullish(string().check(trim(), minLength(1), maxLength(511))),
	isiRingkas: nullish(string().check(trim(), minLength(1), maxLength(511))),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	pegawaiTtdId: nullish(uuidv7()),
	namaTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	jabatanTtd: nullish(string().check(trim(), minLength(1), maxLength(255))),
	pangkatTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	nipTtd: nullish(string().check(trim(), minLength(1), maxLength(31))),
	tempatTtd: string().check(trim(), minLength(1), maxLength(127)),
	items: array(SuratPengantarItemSchema).check(
		minLength(1, 'Minimal satu naskah atau barang wajib diisi')
	)
};

export const SuratPengantarCreateSchema = strictObject({
	...SuratPengantarFields,
	kopSuratId: _default(SuratPengantarFields.kopSuratId, null),
	noTemplate: _default(SuratPengantarFields.noTemplate, null),
	tempatTujuan: _default(SuratPengantarFields.tempatTujuan, null),
	tembusan: _default(SuratPengantarFields.tembusan, []),
	perihal: _default(SuratPengantarFields.perihal, null),
	isiRingkas: _default(SuratPengantarFields.isiRingkas, null),
	keterangan: _default(SuratPengantarFields.keterangan, null),
	pegawaiTtdId: _default(SuratPengantarFields.pegawaiTtdId, null),
	namaTtd: _default(SuratPengantarFields.namaTtd, null),
	jabatanTtd: _default(SuratPengantarFields.jabatanTtd, null),
	pangkatTtd: _default(SuratPengantarFields.pangkatTtd, null),
	nipTtd: _default(SuratPengantarFields.nipTtd, null)
}).check(
	superRefine((data, ctx) => {
		if (!data.pegawaiTtdId && !data.namaTtd) {
			ctx.addIssue({
				code: 'custom',
				path: ['namaTtd'],
				message: 'Nama penandatangan wajib diisi bila pegawai tidak dipilih'
			});
		}
	})
);

export const SuratPengantarUpdateSchema = partial(strictObject(SuratPengantarFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const SuratPengantarTerimaSchema = strictObject({
	tanggalTerima: iso.date(),
	namaPenerima: string().check(trim(), minLength(1, 'Nama penerima wajib diisi'), maxLength(127)),
	jabatanPenerima: _default(nullish(string().check(trim(), minLength(1), maxLength(255))), null),
	nipPenerima: _default(nullish(string().check(trim(), minLength(1), maxLength(31))), null),
	kontakPenerima: _default(nullish(string().check(trim(), minLength(1), maxLength(63))), null),
	catatanTerima: _default(nullish(string().check(trim(), minLength(1), maxLength(511))), null)
});
