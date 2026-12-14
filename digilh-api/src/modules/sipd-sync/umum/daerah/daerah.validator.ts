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

import type { SyncDaerahItem } from './daerah.model';

const uuid = uuidv7();

export const SyncDaerahItemSchema: ZodMiniType<SyncDaerahItem> = object({
	id: uuid,
	namaDaerah: string().check(trim(), minLength(1), maxLength(255)),
	level: number().check(int32()),
	propId: nullish(uuid),
	kabKotaId: nullish(uuid),
	camatId: nullish(uuid),
	lurahId: nullish(uuid),
	sipdIdProp: nullish(number().check(int32())),
	sipdIdKabKota: nullish(number().check(int32())),
	sipdIdCamat: nullish(number().check(int32())),
	sipdIdLurah: nullish(number().check(int32())),
	isDesa: optional(number().check(int32())),
	status: optional(number().check(int32()))
});

export const SyncDaerahUpsertSchema = array(SyncDaerahItemSchema).check(
	minLength(1),
	maxLength(100)
);
