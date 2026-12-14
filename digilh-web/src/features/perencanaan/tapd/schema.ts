import {
	_default,
	array,
	type input,
	int32,
	maxLength,
	minLength,
	nullable,
	object,
	type output,
	partial,
	positive,
	refine,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';
import { asnNipSchema } from '@/shared/utils/validation/nip';

const TapdAnggotaFields = {
	nip: asnNipSchema,
	nama: string(messages.string).check(
		trim(),
		minLength(3, messages.minLength(3)),
		maxLength(255, messages.maxLength(255))
	),
	jabatan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	)
};

const TapdAnggotaSchema = object(TapdAnggotaFields);

const TapdFields = {
	nama: string(messages.string).check(
		trim(),
		minLength(3, messages.minLength(3)),
		maxLength(255, messages.maxLength(255))
	),
	tahun: nullable(int32(messages.int32).check(positive(messages.positive))),
	anggota: array(TapdAnggotaSchema).check(minLength(1, messages.require))
};

export const TapdCreateSchema = object({ ...TapdFields, tahun: _default(TapdFields.tahun, null) });

export const TapdUpdateSchema = partial(object(TapdFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);
const uuidOrArray = union([
	uuidv7(messages.uuid),
	array(uuidv7(messages.uuid)).check(minLength(2, messages.require))
]);
export const TapdAssignSchema = object({ tapdId: uuidv7(messages.uuid), rkaSkpdIds: uuidOrArray });

export type InputCreateSchema = input<typeof TapdCreateSchema>;
export type OutputCreateSchema = output<typeof TapdCreateSchema>;
export type InputUpdateSchema = input<typeof TapdUpdateSchema>;
export type OutputUpdateSchema = output<typeof TapdUpdateSchema>;

export type InputAssignSchema = input<typeof TapdAssignSchema>;
export type OutputAssignSchema = output<typeof TapdAssignSchema>;
