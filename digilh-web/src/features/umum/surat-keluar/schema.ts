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
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const SuratKeluarParamSchema = object({ id: string() });

const SuratKeluarFields = {
	skpdId: uuidv7(messages.uuid),
	penomoranId: uuidv7(messages.uuid),
	klasifikasiId: uuidv7(messages.uuid),
	namaSkpd: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tanggal: string(messages.string).check(
		iso.date(messages.isoDate),
		maxLength(31, messages.maxLength(31))
	),
	noTemplate: nullable(
		string(messages.string).check(trim(), maxLength(127, messages.maxLength(127)))
	),
	tujuan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	tembusan: array(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	perihal: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	isiRingkas: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	sifat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	)
};

export const SuratKeluarCreateSchema = object(SuratKeluarFields);

export const SuratKeluarUpdateSchema = partial(object(SuratKeluarFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof SuratKeluarCreateSchema>;
export type OutputCreateSchema = output<typeof SuratKeluarCreateSchema>;
export type InputUpdateSchema = input<typeof SuratKeluarUpdateSchema>;
export type OutputUpdateSchema = output<typeof SuratKeluarUpdateSchema>;
