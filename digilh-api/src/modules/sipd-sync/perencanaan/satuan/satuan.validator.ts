import {
	array,
	int32,
	maxLength,
	minLength,
	number,
	object,
	optional,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncSatuanItem } from './satuan.model';

const uuid = uuidv7();

export const SyncSatuanItemSchema: ZodMiniType<SyncSatuanItem> = object({
	id: uuid,
	namaSatuan: string().check(trim(), minLength(1), maxLength(255)),
	sipdId: number().check(int32()),
	status: optional(number().check(int32()))
});

export const SyncSatuanUpsertSchema = array(SyncSatuanItemSchema).check(
	minLength(1),
	maxLength(100)
);
