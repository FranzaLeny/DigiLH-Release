import {
	array,
	int32,
	maxLength,
	minLength,
	number,
	object,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncDpaRegisterItem } from './dpa-register.model';

const uuid = uuidv7();

export const SyncDpaRegisterItemSchema: ZodMiniType<SyncDpaRegisterItem> = object({
	sipdJadwalId: number().check(int32()),
	sipdDaerahId: number().check(int32()),
	sipdSkpdId: number().check(int32()),
	jadwalId: uuid,
	skpdId: uuid,
	daerahId: uuid,
	nomorDpa: string().check(trim(), minLength(1), maxLength(255))
});

export const SyncDpaRegisterUpsertSchema = array(SyncDpaRegisterItemSchema).check(
	minLength(1),
	maxLength(500)
);
