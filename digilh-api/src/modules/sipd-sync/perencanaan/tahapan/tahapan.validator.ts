import {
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

import type { SyncTahapanItem } from './tahapan.model';

const uuid = uuidv7();

export const SyncTahapanItemSchema: ZodMiniType<SyncTahapanItem> = object({
	id: uuid,
	namaTahap: string().check(trim(), minLength(1), maxLength(255)),
	statusTahap: nullish(string().check(trim(), maxLength(63))),
	tipeTahap: nullish(string().check(trim(), maxLength(63))),
	status: optional(number().check(int32()))
});

export const SyncTahapanUpsertSchema = array(SyncTahapanItemSchema).check(
	minLength(1),
	maxLength(100)
);
