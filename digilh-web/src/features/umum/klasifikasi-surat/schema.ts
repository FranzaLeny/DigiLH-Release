import {
	array,
	enum as enum_,
	type input,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	partial,
	refine,
	string,
	trim
} from 'zod/mini';

import { KATEGORI_PENOMORAN_VALUES } from '@/features/umum/penomoran/constants';
import { messages } from '@/shared/utils/validation/messages';

export const SuratKlasifikasiParamSchema = object({ id: string() });

const SuratKlasifikasiFields = {
	kode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	pertimbangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(511, messages.maxLength(511))
		)
	),
	kodefikasi: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	parentId: nullable(string(messages.string)),
	kategori: array(enum_(KATEGORI_PENOMORAN_VALUES)).check(minLength(1, messages.require))
};

export const SuratKlasifikasiCreateSchema = object(SuratKlasifikasiFields);

export const SuratKlasifikasiUpdateSchema = partial(object(SuratKlasifikasiFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof SuratKlasifikasiCreateSchema>;
export type OutputCreateSchema = output<typeof SuratKlasifikasiCreateSchema>;
export type InputUpdateSchema = input<typeof SuratKlasifikasiUpdateSchema>;
export type OutputUpdateSchema = output<typeof SuratKlasifikasiUpdateSchema>;
