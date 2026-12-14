import {
	type input,
	int32,
	maxLength,
	minLength,
	nonnegative,
	object,
	type output,
	partial,
	refine,
	string,
	trim
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const SatuanParamSchema = object({ id: string() });

const SatuanFields = {
	namaSatuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	status: int32(messages.int32).check(nonnegative(messages.nonnegative))
};

export const SatuanCreateSchema = object({ namaSatuan: SatuanFields.namaSatuan });

export const SatuanUpdateSchema = partial(object({ namaSatuan: SatuanFields.namaSatuan })).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const SatuanStatusUpdateSchema = object({ status: SatuanFields.status });

export type InputCreateSchema = input<typeof SatuanCreateSchema>;
export type OutputCreateSchema = output<typeof SatuanCreateSchema>;
export type InputUpdateSchema = input<typeof SatuanUpdateSchema>;
export type OutputUpdateSchema = output<typeof SatuanUpdateSchema>;
