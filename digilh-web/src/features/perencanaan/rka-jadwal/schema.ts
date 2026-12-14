import {
	_default,
	type input,
	int32,
	iso,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	object,
	type output,
	partial,
	positive,
	refine,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

const RkaJadwalFields = {
	tahun: int32(messages.int32).check(positive(messages.positive)),
	isPerubahan: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	geserKhusus: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	namaSubTahap: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	namaTahap: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	tahapId: uuidv7(messages.uuid),
	waktuMulai: iso.datetime(),
	waktuSelesai: iso.datetime()
};

export const RkaJadwalCreateSchema = object({
	...RkaJadwalFields,
	namaTahap: _default(RkaJadwalFields.namaTahap, null)
});

export const RkaJadwalUpdateSchema = partial(object(RkaJadwalFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof RkaJadwalCreateSchema>;
export type OutputCreateSchema = output<typeof RkaJadwalCreateSchema>;
export type InputUpdateSchema = input<typeof RkaJadwalUpdateSchema>;
export type OutputUpdateSchema = output<typeof RkaJadwalUpdateSchema>;

export const RkaJadwalExtendSchema = object({ waktuSelesai: RkaJadwalFields.waktuSelesai });

export type InputExtendSchema = input<typeof RkaJadwalExtendSchema>;
export type OutputExtendSchema = output<typeof RkaJadwalExtendSchema>;
