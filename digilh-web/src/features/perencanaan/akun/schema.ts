import {
	_default,
	array,
	type input,
	int32,
	maximum,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	object,
	optional,
	type output,
	partial,
	positive,
	refine,
	string,
	trim,
	uuidv7
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const AkunPerencanaanParamSchema = object({ id: string() });

const AkunPerencanaanFields = {
	kodeAkun: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(63, messages.maxLength(63))
	),
	namaAkun: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	deskripsi: nullable(
		string(messages.string).check(
			trim(),
			minLength(1, messages.require),
			maxLength(255, messages.maxLength(255))
		)
	),
	level: int32(messages.int32).check(positive(messages.positive), maximum(7, messages.maximum)),
	parentId: nullable(uuidv7(messages.uuid)),

	isBagiHasil: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBankeuKhusus: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBankeuUmum: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBarjas: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBl: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBos: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBtt: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isBunga: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isGajiAsn: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isHibahBrg: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isHibahUang: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isLocked: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isModalTanah: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isPembiayaan: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isPendapatan: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isSosialBrg: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isSosialUang: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isSubsidi: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	isTkdn: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	setInput: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	setKabKota: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	setProv: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	setPerjadin: optional(int32(messages.int32).check(nonnegative(messages.nonnegative))),
	tahun: optional(
		array(int32(messages.int32).check(positive(messages.positive))).check(
			minLength(1, messages.require)
		)
	),
	setLokus: nullable(string().check(minLength(1), maxLength(63)))
};

export const AkunPerencanaanCreateSchema = object({
	...AkunPerencanaanFields,
	sipdId: optional(nullable(int32(messages.int32).check(positive(messages.positive)))),
	sipdDaerahId: optional(nullable(int32(messages.int32).check(positive(messages.positive)))),
	sipdJnsDanaId: optional(nullable(int32(messages.int32).check(positive(messages.positive)))),
	deskripsi: _default(AkunPerencanaanFields.deskripsi, null),
	parentId: optional(AkunPerencanaanFields.parentId)
});

export const AkunPerencanaanUpdateSchema = partial(object(AkunPerencanaanFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof AkunPerencanaanCreateSchema>;
export type OutputCreateSchema = output<typeof AkunPerencanaanCreateSchema>;
export type InputUpdateSchema = input<typeof AkunPerencanaanUpdateSchema>;
export type OutputUpdateSchema = output<typeof AkunPerencanaanUpdateSchema>;
