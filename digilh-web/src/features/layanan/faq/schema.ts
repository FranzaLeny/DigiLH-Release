import {
	type input,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	trim
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const FaqFields = {
	pertanyaan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(500, messages.maxLength(500))
	),
	jawaban: string(messages.string).check(trim(), minLength(1, messages.require)),
	kategori: optional(
		nullable(string(messages.string).check(trim(), maxLength(100, messages.maxLength(100))))
	),
	urutan: optional(nullable(int32(messages.int32).check(nonnegative(messages.nonnegative))))
};

export const FaqCreateSchema = object(FaqFields);

export const FaqUpdateSchema = partial(object(FaqFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof FaqCreateSchema>;
export type OutputCreateSchema = output<typeof FaqCreateSchema>;
export type InputUpdateSchema = input<typeof FaqUpdateSchema>;
export type OutputUpdateSchema = output<typeof FaqUpdateSchema>;
