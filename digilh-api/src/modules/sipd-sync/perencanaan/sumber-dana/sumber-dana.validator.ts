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
	positive,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncMapSumberDanaTahunItem, SyncSumberDanaItem } from './sumber-dana.model';

const uuid = uuidv7();

export const SyncSumberDanaItemSchema: ZodMiniType<SyncSumberDanaItem> = object({
	id: uuid,
	kodeDana: string().check(trim(), minLength(1), maxLength(63)),
	namaDana: string().check(trim(), minLength(1), maxLength(511)),
	level: _default(number().check(int32(), nonnegative()), 1),
	status: _default(number().check(int32()), 1),
	setInput: _default(number().check(int32()), 0),
	setKabKota: _default(number().check(int32()), 0),
	setProv: _default(number().check(int32()), 0),
	sipdId: number().check(int32()),
	sipdDaerahId: nullish(number().check(int32())),
	sipdJnsDanaId: nullish(number().check(int32())),
	sipdTypeDanaId: nullish(number().check(int32()))
});

export const SyncSumberDanaUpsertSchema = array(SyncSumberDanaItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncMapSumberDanaTahunItemSchema: ZodMiniType<SyncMapSumberDanaTahunItem> = object({
	tahun: number().check(int32(), positive()),
	sumberDanaId: uuid
});

export const SyncMapSumberDanaTahunUpsertSchema = array(SyncMapSumberDanaTahunItemSchema).check(
	minLength(1),
	maxLength(100)
);
