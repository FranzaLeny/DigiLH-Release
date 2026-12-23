import {
	array,
	type input,
	int32,
	iso,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	positive,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { PelaksanaSchema } from '@/features/umum/perjalanan-dinas/schema';
import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

const TextItemSchema = object({
	value: string(messages.string).check(trim(), minLength(1, messages.require))
});

export const NotaDinasPdUpsertSchema = object({
	skpdId: uuidv7(messages.uuid),
	namaSkpd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tahun: int32(messages.int32).check(positive(messages.positive)),
	penomoranId: uuidv7(messages.uuid),
	klasifikasiId: uuidv7(messages.uuid),
	kopSuratId: nullable(uuidv7(messages.uuid)),
	tanggal: nullable(iso.date(messages.isoDate)),
	noTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	tujuanSurat: array(TextItemSchema).check(
		minLength(1, 'Minimal satu tujuan nota dinas wajib diisi')
	),
	tembusan: array(string(messages.string).check(trim())),
	perihal: nullable(string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))),
	isiRingkas: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	),
	keterangan: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	dasar: array(TextItemSchema).check(minLength(1, 'Minimal satu dasar pelaksanaan wajib diisi')),
	kodeKegiatan: nullable(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	namaKegiatan: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	),
	kodeSubGiat: nullable(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	namaSubGiat: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	),
	latarBelakangKinerja: string(messages.string).check(
		trim(),
		minLength(1, 'Latar belakang kinerja wajib diisi')
	),
	latarBelakangMasalah: string(messages.string).check(
		trim(),
		minLength(1, 'Latar belakang masalah wajib diisi')
	),
	hasilDiharapkan: array(TextItemSchema).check(
		minLength(1, 'Minimal satu hasil yang diharapkan wajib diisi')
	),
	pernyataanDana: string(messages.string).check(
		trim(),
		minLength(1, 'Pernyataan ketersediaan dana wajib diisi')
	),
	tanggalBerangkat: iso.date(messages.isoDate),
	tanggalPulang: iso.date(messages.isoDate),
	jumlahHari: int32(messages.int32).check(positive(messages.positive)),
	tempatTujuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	maksudPd: string(messages.string).check(trim(), minLength(1, messages.require)),
	subBlId: nullable(uuidv7(messages.uuid)),
	akunId: nullable(uuidv7(messages.uuid)),
	pembebananKegiatan: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	),
	sumberDana: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	kodeRekening: nullable(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	tempatTtd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	pegawaiTtdId: nullable(uuidv7(messages.uuid)),
	namaTtd: nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))),
	jabatanTtd: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	pangkatTtd: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	nipTtd: nullable(asnNipSchema),
	pelaksana: array(PelaksanaSchema).check(minLength(1, 'Minimal satu pelaksana wajib diisi'))
}).check(
	superRefine((data, ctx) => {
		if (!data.namaTtd?.trim()) {
			ctx.addIssue({ code: 'custom', path: ['namaTtd'], message: 'Nama penandatangan wajib diisi' });
		}
	})
);

export type InputNotaDinasSchema = input<typeof NotaDinasPdUpsertSchema>;
export type OutputNotaDinasSchema = output<typeof NotaDinasPdUpsertSchema>;
