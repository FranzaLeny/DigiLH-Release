import {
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

const PangkatGolonganFields = {
	kode: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(15, messages.maxLength(15))
	),
	pangkat: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	golongan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	ruang: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(63, messages.maxLength(63))
		)
	),
	keterangan: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	)
};

export const PangkatGolonganCreateSchema = object(PangkatGolonganFields);

export const PangkatGolonganUpdateSchema = partial(object(PangkatGolonganFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof PangkatGolonganCreateSchema>;
export type OutputCreateSchema = output<typeof PangkatGolonganCreateSchema>;
export type InputUpdateSchema = input<typeof PangkatGolonganUpdateSchema>;
export type OutputUpdateSchema = output<typeof PangkatGolonganUpdateSchema>;
