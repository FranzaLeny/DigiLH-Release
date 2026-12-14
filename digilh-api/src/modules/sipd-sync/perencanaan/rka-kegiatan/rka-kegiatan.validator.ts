import {
	array,
	int32,
	maxLength,
	minLength,
	nullish,
	number,
	object,
	pipe,
	positive,
	refine,
	string,
	transform,
	trim,
	union,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type {
	SyncRkaGiatCapaianItem,
	SyncRkaGiatHasilItem,
	SyncRkaGiatItem,
	SyncRkaGiatOutputItem
} from './rka-kegiatan.model';

const uuid = uuidv7();

export const SyncRkaGiatItemSchema: ZodMiniType<SyncRkaGiatItem> = object({
	id: uuid,
	sipdBlId: number().check(int32(), positive()),
	giatId: uuid,
	kodeBl: string().check(trim(), minLength(1), maxLength(255)),
	sasaran: string().check(trim(), minLength(1), maxLength(511)),
	jadwalId: uuid
});

export const SyncRkaGiatUpsertSchema = array(SyncRkaGiatItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaGiatCapaianItemSchema: ZodMiniType<SyncRkaGiatCapaianItem> = object({
	id: uuid,
	rkaGiatId: uuid,
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodeRpjm: nullish(string().check(trim(), minLength(1), maxLength(255))),
	sipdId: nullish(number().check(int32()))
});

export const SyncRkaGiatCapaianUpsertSchema = array(SyncRkaGiatCapaianItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaGiatHasilItemSchema: ZodMiniType<SyncRkaGiatHasilItem> = object({
	id: uuid,
	rkaGiatId: uuid,
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(
		union([
			number(),
			pipe(
				string().check(
					trim(),
					minLength(1, 'Target tidak boleh kosong'),
					refine((v) => Number.isFinite(Number(v)), 'Target harus berupa angka yang valid')
				),
				transform((v) => Number(v))
			)
		])
	),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	tolakUkurSub: nullish(string().check(trim(), minLength(1), maxLength(511))),
	targetSub: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuanSub: nullish(string().check(trim(), minLength(1), maxLength(255))),
	targetSubTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	sipdId: nullish(number().check(int32()))
});

export const SyncRkaGiatHasilUpsertSchema = array(SyncRkaGiatHasilItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaGiatOutputItemSchema: ZodMiniType<SyncRkaGiatOutputItem> = object({
	id: uuid,
	rkaGiatId: uuid,
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	kodeRpjm: nullish(string().check(trim(), minLength(1), maxLength(255))),
	kodeRenstra: nullish(string().check(trim(), minLength(1), maxLength(255))),
	sipdId: nullish(number().check(int32()))
});

export const SyncRkaGiatOutputUpsertSchema = array(SyncRkaGiatOutputItemSchema).check(
	minLength(1),
	maxLength(100)
);
