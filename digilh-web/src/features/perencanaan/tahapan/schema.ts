import {
	_default,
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

import { messages } from '@/shared/utils/validation/messages';

const TahapanFields = {
	namaTahap: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	statusTahap: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	tipeTahap: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	)
};

export const TahapanCreateSchema = object({
	...TahapanFields,
	statusTahap: _default(TahapanFields.statusTahap, null),
	tipeTahap: _default(TahapanFields.tipeTahap, null)
});

export const TahapanUpdateSchema = partial(object(TahapanFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof TahapanCreateSchema>;
export type OutputCreateSchema = output<typeof TahapanCreateSchema>;
export type InputUpdateSchema = input<typeof TahapanUpdateSchema>;
export type OutputUpdateSchema = output<typeof TahapanUpdateSchema>;
