import {
	array,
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

export const LayananPublikFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	deskripsi: string(messages.string).check(trim(), minLength(1, messages.require)),
	url: optional(
		nullable(string(messages.string).check(trim(), maxLength(511, messages.maxLength(511))))
	),
	sasaran: optional(
		nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127))))
	),
	waktuProses: optional(
		nullable(string(messages.string).check(trim(), maxLength(127, messages.maxLength(127))))
	),
	persyaratan: optional(
		nullable(array(string(messages.string).check(trim(), minLength(1, messages.require))))
	),
	prosedur: optional(
		nullable(array(string(messages.string).check(trim(), minLength(1, messages.require))))
	),
	actionLabel: optional(
		nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63))))
	),
	kontak: optional(
		nullable(string(messages.string).check(trim(), maxLength(63, messages.maxLength(63))))
	),
	urutan: optional(nullable(int32(messages.int32).check(nonnegative(messages.nonnegative))))
};

export const LayananPublikCreateSchema = object(LayananPublikFields);

export const LayananPublikUpdateSchema = partial(object(LayananPublikFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof LayananPublikCreateSchema>;
export type OutputCreateSchema = output<typeof LayananPublikCreateSchema>;
export type InputUpdateSchema = input<typeof LayananPublikUpdateSchema>;
export type OutputUpdateSchema = output<typeof LayananPublikUpdateSchema>;
