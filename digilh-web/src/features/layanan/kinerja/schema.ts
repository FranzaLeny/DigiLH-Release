import {
	type input,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	number,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	trim
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const KinerjaFields = {
	kode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	judul: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	deskripsi: string(messages.string).check(trim(), minLength(1, messages.require)),
	nilai: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	nilaiNumerik: optional(nullable(number(messages.number))),
	satuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	statusLabel: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	statusColor: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(31, messages.maxLength(31))
	),
	targetNilai: optional(
		nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127))))
	),
	periode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	sumberData: optional(
		nullable(string(messages.string).check(trim(), maxLength(255, messages.maxLength(255))))
	),
	urutan: optional(nullable(int32(messages.int32).check(nonnegative(messages.nonnegative))))
};

export const KinerjaCreateSchema = object(KinerjaFields);

export const KinerjaUpdateSchema = partial(object(KinerjaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof KinerjaCreateSchema>;
export type OutputCreateSchema = output<typeof KinerjaCreateSchema>;
export type InputUpdateSchema = input<typeof KinerjaUpdateSchema>;
export type OutputUpdateSchema = output<typeof KinerjaUpdateSchema>;
