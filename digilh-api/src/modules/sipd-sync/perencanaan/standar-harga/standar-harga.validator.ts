import {
	_default,
	array,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	number,
	object,
	optional,
	positive,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncMapStandarHargaAkunItem, SyncStandarHargaItem } from './standar-harga.model';

const uuid = uuidv7();

export const SyncStandarHargaItemSchema: ZodMiniType<SyncStandarHargaItem> = object({
	id: uuid,
	harga: _default(number().check(nonnegative()), 0),
	kelompok: number().check(int32()),
	kodeKelStandarHarga: string().check(trim(), minLength(1), maxLength(63)),
	kodeStandarHarga: string().check(trim(), minLength(1), maxLength(63)),
	namaKelStandarHarga: string().check(trim(), minLength(1), maxLength(511)),
	namaStandarHarga: string().check(trim(), minLength(1), maxLength(511)),
	nilaiTkdn: _default(number().check(nonnegative()), 0),
	satuan: string().check(trim(), minLength(1), maxLength(63)),
	tahun: number().check(int32(), positive()),
	tipeStandarHarga: string().check(trim(), minLength(1), maxLength(31)),
	status: optional(number().check(int32())),
	isPdn: _default(number().check(int32()), 1),
	isSipd: _default(number().check(int32()), 1),
	spek: nullish(string().check(trim(), maxLength(511))),
	sipdId: number().check(int32()),
	sipdDaerahId: nullish(number().check(int32())),
	sipdKelStandarHargaId: nullish(number().check(int32()))
});

export const SyncStandarHargaUpsertSchema = array(SyncStandarHargaItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncMapStandarHargaAkunItemSchema: ZodMiniType<SyncMapStandarHargaAkunItem> = object({
	standarHargaId: uuid,
	akunId: uuid
});

export const SyncMapStandarHargaAkunUpsertSchema = array(SyncMapStandarHargaAkunItemSchema).check(
	minLength(1),
	maxLength(100)
);
