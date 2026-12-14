import {
	enum as _enum,
	type input,
	iso,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	partial,
	refine,
	string,
	superRefine,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const SuratMasukParamSchema = object({ id: string() });

const SuratMasukFields = {
	skpdId: uuidv7(messages.uuid),
	namaSkpd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	penomoranId: uuidv7(messages.uuid),
	noBerkas: nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	pengirim: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tanggalSurat: string(messages.string).check(iso.date(messages.isoDate)),
	noSurat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	perihal: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	noPetunjuk: nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	noPaket: nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))),
	sifat: _enum(['B', 'P', 'S', 'R', 'SS']),
	tanggalTerima: string(messages.string).check(iso.date(messages.isoDate)),
	pegawaiId: nullable(uuidv7(messages.uuid)),
	namaPenerima: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	)
};

export const SuratMasukCreateSchema = object(SuratMasukFields).check(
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

export const SuratMasukUpdateSchema = partial(object(SuratMasukFields)).check(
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

export type InputCreateSchema = input<typeof SuratMasukCreateSchema>;
export type OutputCreateSchema = output<typeof SuratMasukCreateSchema>;
export type InputUpdateSchema = input<typeof SuratMasukUpdateSchema>;
export type OutputUpdateSchema = output<typeof SuratMasukUpdateSchema>;
