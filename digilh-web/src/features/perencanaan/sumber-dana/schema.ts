import {
	_default,
	array,
	type input,
	int32,
	maxLength,
	minLength,
	nonnegative,
	object,
	type output,
	partial,
	positive,
	refine,
	string,
	trim
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const SumberDanaParamSchema = object({ id: string() });

const SumberDanaFields = {
	kodeDana: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	namaDana: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	level: int32(messages.int32).check(positive(messages.positive)),
	setInput: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	setKabKota: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	setProv: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	tahun: array(int32(messages.int32).check(positive(messages.positive))).check(
		minLength(1, messages.require)
	),
	status: int32(messages.int32).check(nonnegative(messages.nonnegative))
};

export const SumberDanaCreateSchema = object({
	...SumberDanaFields,
	level: _default(SumberDanaFields.level, 1),
	setInput: _default(SumberDanaFields.setInput, 1),
	setKabKota: _default(SumberDanaFields.setKabKota, 1),
	setProv: _default(SumberDanaFields.setProv, 0)
});

export const SumberDanaUpdateSchema = partial(object(SumberDanaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const SumberDanaStatusUpdateSchema = object({ status: SumberDanaFields.status });

export type InputCreateSchema = input<typeof SumberDanaCreateSchema>;
export type OutputCreateSchema = output<typeof SumberDanaCreateSchema>;
export type InputUpdateSchema = input<typeof SumberDanaUpdateSchema>;
export type OutputUpdateSchema = output<typeof SumberDanaUpdateSchema>;
