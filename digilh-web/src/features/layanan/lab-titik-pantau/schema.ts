import {
	type input,
	maxLength,
	minLength,
	nullable,
	object,
	optional,
	type output,
	partial,
	refine,
	string,
	trim
} from 'zod/mini';

import { zStatusEnum } from '@/shared/utils/validation/enum';
import { messages } from '@/shared/utils/validation/messages';
import { STATUS_LAB_TITIK_PANTAU } from './constants';

const LabTitikPantauFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(127, messages.maxLength(127))
	),
	alamat: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	latitude: optional(nullable(string(messages.string).check(trim()))),
	longitude: optional(nullable(string(messages.string).check(trim())))
};

export const LabTitikPantauCreateSchema = object(LabTitikPantauFields);

export const LabTitikPantauUpdateSchema = partial(
	object({ ...LabTitikPantauFields, status: optional(zStatusEnum(STATUS_LAB_TITIK_PANTAU)) })
).check(refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong'));

export type InputCreateSchema = input<typeof LabTitikPantauCreateSchema>;
export type OutputCreateSchema = output<typeof LabTitikPantauCreateSchema>;
export type InputUpdateSchema = input<typeof LabTitikPantauUpdateSchema>;
export type OutputUpdateSchema = output<typeof LabTitikPantauUpdateSchema>;
