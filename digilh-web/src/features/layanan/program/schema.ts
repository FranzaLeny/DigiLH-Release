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

export const ProgramFields = {
	judul: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	kategori: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	highlight: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	ringkasan: string(messages.string).check(trim(), minLength(1, messages.require)),
	deskripsi: optional(nullable(string(messages.string).check(trim()))),
	gambarSampul: optional(
		nullable(
			string(messages.string).check(
				trim(),
				minLength(1, messages.require),
				maxLength(1024, messages.maxLength(1024))
			)
		)
	),
	targetWilayah: optional(
		nullable(string(messages.string).check(trim(), maxLength(255, messages.maxLength(255))))
	),
	urutan: optional(nullable(int32(messages.int32).check(nonnegative(messages.nonnegative))))
};

export const ProgramCreateSchema = object(ProgramFields);

export const ProgramUpdateSchema = partial(object(ProgramFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof ProgramCreateSchema>;
export type OutputCreateSchema = output<typeof ProgramCreateSchema>;
export type InputUpdateSchema = input<typeof ProgramUpdateSchema>;
export type OutputUpdateSchema = output<typeof ProgramUpdateSchema>;
