import { iso } from 'zod';
import {
	_default,
	array,
	boolean,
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
	strictObject,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { getCurrentYear } from '@core/utils/date';
import { PelaksanaSchema } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.validator';
import { asnNipSchema, OffsetSchema, statusSchema } from '@/core/validators/zod';

export const NotaDinasPdParamSchema = strictObject({ id: uuidv7() });

const NotaDinasPdQuerySchema = strictObject({
	skpdId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	penomoranId: optional(union([uuidv7(), array(uuidv7()).check(minLength(2))])),
	status: optional(
		union([
			coerce.number().check(statusSchema),
			array(coerce.number().check(statusSchema)).check(minLength(2))
		])
	),
	sort: optional(
		union([
			string().check(trim(), maxLength(63)),
			array(string().check(trim(), maxLength(63))).check(minLength(2))
		])
	),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear),
	tanggalMulai: optional(iso.date()),
	tanggalAkhir: optional(iso.date())
});

export const NotaDinasPdPaginationSchema = extend(OffsetSchema, NotaDinasPdQuerySchema.shape);

export const NotaDinasPdCountSchema = pick(NotaDinasPdPaginationSchema, {
	search: true,
	skpdId: true,
	penomoranId: true,
	status: true,
	tahun: true,
	tanggalMulai: true,
	tanggalAkhir: true
});

export const NotaDinasPdOpsiPenomoranQuerySchema = strictObject({
	skpdId: uuidv7(),
	tahun: _default(coerce.number().check(int32(), positive()), getCurrentYear)
});

const NotaDinasPdFields = {
	perjalananDinasId: nullish(uuidv7()),
	skpdId: uuidv7(),
	namaSkpd: string().check(trim(), minLength(1), maxLength(255)),
	tahun: optional(int32().check(positive())),
	penomoranId: uuidv7(),
	klasifikasiId: uuidv7(),
	kopSuratId: nullish(uuidv7()),
	tanggal: nullish(iso.date()),
	noTemplate: nullish(string().check(trim(), minLength(1), maxLength(127))),
	tujuanSurat: array(string().check(trim(), minLength(1), maxLength(511))).check(
		minLength(1, 'Minimal satu tujuan nota dinas wajib diisi')
	),
	tembusan: array(string().check(trim(), minLength(1), maxLength(511))),
	perihal: nullish(string().check(trim(), minLength(1), maxLength(511))),
	isiRingkas: nullish(string().check(trim(), minLength(1), maxLength(511))),
	keterangan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	dasar: array(string().check(trim(), minLength(1))).check(
		minLength(1, 'Minimal satu dasar pelaksanaan wajib diisi')
	),
	kodeKegiatan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	namaKegiatan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodeSubGiat: nullish(string().check(trim(), minLength(1), maxLength(63))),
	namaSubGiat: nullish(string().check(trim(), minLength(1), maxLength(511))),
	latarBelakangKinerja: string().check(trim(), minLength(1, 'Latar belakang kinerja wajib diisi')),
	latarBelakangMasalah: string().check(trim(), minLength(1, 'Latar belakang masalah wajib diisi')),
	hasilDiharapkan: array(string().check(trim(), minLength(1))).check(
		minLength(1, 'Minimal satu hasil yang diharapkan wajib diisi')
	),
	pernyataanDana: string().check(trim(), minLength(1, 'Pernyataan ketersediaan dana wajib diisi')),
	tanggalBerangkat: iso.date(),
	tanggalPulang: iso.date(),
	jumlahHari: int32().check(positive()),
	tempatTujuan: string().check(trim(), minLength(1, 'Tempat tujuan wajib diisi'), maxLength(255)),
	maksudPd: string().check(trim(), minLength(1, 'Maksud perjalanan dinas wajib diisi')),
	subBlId: nullish(uuidv7()),
	akunId: nullish(uuidv7()),
	pembebananKegiatan: nullish(string().check(trim(), minLength(1), maxLength(511))),
	sumberDana: nullish(string().check(trim(), minLength(1), maxLength(255))),
	kodeRekening: nullish(string().check(trim(), minLength(1), maxLength(63))),
	tempatTtd: string().check(trim(), minLength(1), maxLength(127)),
	pegawaiTtdId: nullish(uuidv7()),
	namaTtd: string().check(trim(), minLength(1, 'Nama penandatangan wajib diisi'), maxLength(127)),
	jabatanTtd: nullish(string().check(trim(), minLength(1), maxLength(255))),
	pangkatTtd: nullish(string().check(trim(), minLength(1), maxLength(127))),
	nipTtd: nullish(asnNipSchema),
	pelaksana: array(PelaksanaSchema).check(minLength(1, 'Minimal satu pelaksana wajib diisi'))
};

export const NotaDinasPdCreateSchema = strictObject({
	...NotaDinasPdFields,
	perjalananDinasId: _default(NotaDinasPdFields.perjalananDinasId, null),
	kopSuratId: _default(NotaDinasPdFields.kopSuratId, null),
	tanggal: _default(NotaDinasPdFields.tanggal, null),
	noTemplate: _default(NotaDinasPdFields.noTemplate, null),
	tembusan: _default(NotaDinasPdFields.tembusan, []),
	perihal: _default(NotaDinasPdFields.perihal, null),
	isiRingkas: _default(NotaDinasPdFields.isiRingkas, null),
	keterangan: _default(NotaDinasPdFields.keterangan, null),
	kodeKegiatan: _default(NotaDinasPdFields.kodeKegiatan, null),
	namaKegiatan: _default(NotaDinasPdFields.namaKegiatan, null),
	kodeSubGiat: _default(NotaDinasPdFields.kodeSubGiat, null),
	namaSubGiat: _default(NotaDinasPdFields.namaSubGiat, null),
	subBlId: _default(NotaDinasPdFields.subBlId, null),
	akunId: _default(NotaDinasPdFields.akunId, null),
	pembebananKegiatan: _default(NotaDinasPdFields.pembebananKegiatan, null),
	sumberDana: _default(NotaDinasPdFields.sumberDana, null),
	kodeRekening: _default(NotaDinasPdFields.kodeRekening, null),
	pegawaiTtdId: _default(NotaDinasPdFields.pegawaiTtdId, null),
	jabatanTtd: _default(NotaDinasPdFields.jabatanTtd, null),
	pangkatTtd: _default(NotaDinasPdFields.pangkatTtd, null),
	nipTtd: _default(NotaDinasPdFields.nipTtd, null)
});

export const NotaDinasPdUpdateSchema = partial(strictObject(NotaDinasPdFields));

export const GenerateNotaDinasDariPdSchema = strictObject({
	perjalananDinasId: uuidv7(),
	gunakanAi: _default(optional(boolean()), true)
});

export const RegisterNotaDinasPdSchema = strictObject({ tanggal: optional(iso.date()) });
