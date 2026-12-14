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

import type { SyncRkaSubGiatRinciKetItem } from './rka-sub-kegiatan-rinci-ket.model';

const uuid = uuidv7();

export const SyncRkaSubGiatRinciKetItemSchema: ZodMiniType<SyncRkaSubGiatRinciKetItem> = object({
	id: uuid,
	nama: string().check(trim(), minLength(1), maxLength(511)),
	rkaSubGiatAktifId: uuid,
	sipdKetSubBlId: number().check(int32()),
	sipdId: number().check(int32())
});

export const SyncRkaSubGiatRinciKetUpsertSchema = array(SyncRkaSubGiatRinciKetItemSchema).check(
	minLength(1),
	maxLength(100)
);
