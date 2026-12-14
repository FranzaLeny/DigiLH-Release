import {
	type input,
	int32,
	maximum,
	maxLength,
	minLength,
	nonnegative,
	nullable,
	number,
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

const budgetSchema = number(messages.number).check(nonnegative(messages.nonnegative));

const numberIdSchema = int32(messages.int32).check(positive(messages.positive));

const string63Schema = string(messages.string).check(
	trim(),
	minLength(1, messages.require),
	maxLength(63, messages.maxLength(63))
);

const string255Schema = string(messages.string).check(
	trim(),
	minLength(1, messages.require),
	maxLength(255, messages.maxLength(255))
);

const string511Schema = string(messages.string).check(
	trim(),
	minLength(1, messages.require),
	maxLength(511, messages.maxLength(511))
);

const RkaSubGiatFields = {
	sipdDaerahId: nullable(numberIdSchema),
	daerahId: uuidv7(messages.uuid),
	bidurId: uuidv7(messages.uuid),
	sipdSubSkpdId: nullable(numberIdSchema),
	sipdProgramId: nullable(numberIdSchema),
	sipdSkpdId: nullable(numberIdSchema),
	sipdBlId: nullable(numberIdSchema),
	sipdGiatId: nullable(numberIdSchema),
	sipdSubGiatId: nullable(numberIdSchema),
	sipdSubBlId: nullable(numberIdSchema),
	subGiatId: uuidv7(messages.uuid),
	giatId: uuidv7(messages.uuid),
	programId: uuidv7(messages.uuid),
	skpdId: uuidv7(messages.uuid),
	subSkpdId: uuidv7(messages.uuid),
	rkaGiatId: uuidv7(messages.uuid),
	rkaGiatMurniId: nullable(uuidv7(messages.uuid)),
	rkaSubGiatMurniId: nullable(uuidv7(messages.uuid)),
	rkaSubGiatAktifId: nullable(uuidv7(messages.uuid)),
	jadwalId: uuidv7(messages.uuid),
	jadwalMurniId: nullable(uuidv7(messages.uuid)),
	waktuAwal: int32(messages.int32).check(positive(messages.positive), maximum(12)),
	waktuAkhir: int32(messages.int32).check(positive(messages.positive), maximum(12)),
	kodeSbl: string63Schema,
	kodeSubGiat: string63Schema,
	namaSubGiat: string255Schema,
	kodeGiat: string63Schema,
	namaGiat: string255Schema,
	kodeProgram: string63Schema,
	namaProgram: string255Schema,
	kodeSkpd: string63Schema,
	namaSkpd: string255Schema,
	kodeSubSkpd: nullable(string63Schema),
	namaSubSkpd: nullable(string255Schema),

	pagu: budgetSchema,
	paguMurni: budgetSchema,
	paguIndikatif: budgetSchema,
	paguNDepan: budgetSchema,
	paguNLalu: budgetSchema,
	paguN2Depan: budgetSchema,
	paguN2Lalu: budgetSchema,
	rkpdMurni: budgetSchema,
	rkpdPak: budgetSchema,
	kuaMurni: budgetSchema,
	kuaPak: budgetSchema,
	outputTeks: nullable(string511Schema)
};

export const RkaSubGiatCreateSchema = object(RkaSubGiatFields);

export const RkaSubGiatUpdateSchema = partial(object(RkaSubGiatFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export type InputCreateSchema = input<typeof RkaSubGiatCreateSchema>;
export type OutputCreateSchema = output<typeof RkaSubGiatCreateSchema>;
export type InputUpdateSchema = input<typeof RkaSubGiatUpdateSchema>;
export type OutputUpdateSchema = output<typeof RkaSubGiatUpdateSchema>;
