import {
	array,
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

const SuratPengantarItemSchema = object({
	uraian: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	banyaknya: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	keterangan: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	)
});

const SuratPengantarFields = {
	skpdId: uuidv7(messages.uuid),
	namaSkpd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	penomoranId: uuidv7(messages.uuid),
	klasifikasiId: uuidv7(messages.uuid),
	kopSuratId: nullable(uuidv7(messages.uuid)),
	tanggal: string(messages.string).check(
		iso.date(messages.isoDate),
		maxLength(31, messages.maxLength(31))
	),
	noTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	sifat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	tujuan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	).check(minLength(1, 'Minimal satu tujuan surat wajib diisi')),
	tempatTujuan: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	tembusan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	perihal: nullable(string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))),
	isiRingkas: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	),
	keterangan: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	pegawaiTtdId: nullable(uuidv7(messages.uuid)),
	namaTtd: nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))),
	jabatanTtd: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	pangkatTtd: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	nipTtd: nullable(string(messages.string).check(trim(), maxLength(31, messages.maxLength(31)))),
	tempatTtd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	items: array(SuratPengantarItemSchema).check(
		minLength(1, 'Minimal satu naskah atau barang wajib diisi')
	)
};

export const SuratPengantarCreateSchema = object(SuratPengantarFields).check(
	superRefine((data, ctx) => {
		if (!data.pegawaiTtdId && !data.namaTtd?.trim()) {
			ctx.addIssue({
				code: 'custom',
				path: ['namaTtd'],
				message: 'Nama penandatangan wajib diisi bila pegawai tidak dipilih'
			});
		}
	})
);

export const SuratPengantarUpdateSchema = partial(object(SuratPengantarFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const SuratPengantarTerimaSchema = object({
	tanggalTerima: string(messages.string).check(iso.date(messages.isoDate)),
	namaPenerima: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	jabatanPenerima: nullable(
		string(messages.string).check(trim(), maxLength(255, messages.maxLength(255)))
	),
	nipPenerima: nullable(
		string(messages.string).check(trim(), maxLength(31, messages.maxLength(31)))
	),
	kontakPenerima: nullable(
		string(messages.string).check(trim(), maxLength(63, messages.maxLength(63)))
	),
	catatanTerima: nullable(
		string(messages.string).check(trim(), maxLength(511, messages.maxLength(511)))
	)
});

export type InputCreateSchema = input<typeof SuratPengantarCreateSchema>;
export type OutputCreateSchema = output<typeof SuratPengantarCreateSchema>;
export type InputUpdateSchema = input<typeof SuratPengantarUpdateSchema>;
export type OutputUpdateSchema = output<typeof SuratPengantarUpdateSchema>;
export type InputTerimaSchema = input<typeof SuratPengantarTerimaSchema>;
export type OutputTerimaSchema = output<typeof SuratPengantarTerimaSchema>;
