import {
	_default,
	array,
	int32,
	maxLength,
	minLength,
	nullish,
	number,
	object,
	optional,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncSkpdItem } from './skpd.model';

const uuid = uuidv7();

export const SyncSkpdItemSchema: ZodMiniType<SyncSkpdItem> = object({
	id: uuid,
	kode: string().check(trim(), minLength(1), maxLength(63)),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	skpdId: nullish(uuid),
	singkatan: nullish(string().check(trim(), maxLength(63))),
	isSkpd: optional(number().check(int32())),
	status: optional(number().check(int32())),
	isDefault: optional(number().check(int32())),
	sipdDaerahId: nullish(number().check(int32())),
	sipdKecamatanId: nullish(number().check(int32())),
	sipdId: nullish(number().check(int32())),
	sipdSkpdId: nullish(number().check(int32())),
	sipdBidurIds: _default(array(number().check(int32())), [])
});

export const SyncSkpdUpsertSchema = array(SyncSkpdItemSchema).check(minLength(1), maxLength(100));
