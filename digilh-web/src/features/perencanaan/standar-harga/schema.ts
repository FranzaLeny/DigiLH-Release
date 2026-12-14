import {
	_default,
	type input,
	int32,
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
	trim
} from 'zod/mini';

import { messages } from '@/shared/utils/validation/messages';

export const StandarHargaParamSchema = object({ id: string() });

const StandarHargaFields = {
	harga: number(messages.number).check(nonnegative(messages.nonnegative)),
	kelompok: int32(messages.int32).check(positive(messages.positive)),
	kodeKelStandarHarga: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	kodeStandarHarga: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	namaKelStandarHarga: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	namaStandarHarga: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(511, messages.maxLength(511))
	),
	nilaiTkdn: number(messages.number).check(nonnegative(messages.nonnegative)),
	satuan: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	tahun: int32(messages.int32).check(positive(messages.positive)),
	tipeStandarHarga: string(messages.string).check(
		trim(),
		minLength(1, messages.require),
		maxLength(255, messages.maxLength(255))
	),
	isPdn: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	isSipd: int32(messages.int32).check(nonnegative(messages.nonnegative)),
	spek: nullable(string(messages.string).check(trim())),
	status: int32(messages.int32).check(nonnegative(messages.nonnegative))
};

export const StandarHargaCreateSchema = object({
	...StandarHargaFields,
	isPdn: _default(StandarHargaFields.isPdn, 0),
	isSipd: _default(StandarHargaFields.isSipd, 0),
	spek: _default(StandarHargaFields.spek, null),
	nilaiTkdn: _default(StandarHargaFields.nilaiTkdn, 0)
});

export const StandarHargaUpdateSchema = partial(object(StandarHargaFields)).check(
	refine((data) => Object.keys(data).length > 0, 'Data tidak boleh kosong')
);

export const StandarHargaStatusUpdateSchema = object({ status: StandarHargaFields.status });

export type InputCreateSchema = input<typeof StandarHargaCreateSchema>;
export type OutputCreateSchema = output<typeof StandarHargaCreateSchema>;
export type InputUpdateSchema = input<typeof StandarHargaUpdateSchema>;
export type OutputUpdateSchema = output<typeof StandarHargaUpdateSchema>;
