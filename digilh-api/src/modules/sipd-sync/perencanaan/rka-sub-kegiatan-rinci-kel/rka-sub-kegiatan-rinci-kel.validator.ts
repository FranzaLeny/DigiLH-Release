import {
	_default,
	array,
	int32,
	maxLength,
	minLength,
	nullish,
	number,
	object,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncRkaSubGiatRinciKelItem } from './rka-sub-kegiatan-rinci-kel.model';

const uuid = uuidv7();

export const SyncRkaSubGiatRinciKelItemSchema: ZodMiniType<SyncRkaSubGiatRinciKelItem> = object({
	id: uuid,
	nama: string().check(trim(), minLength(1), maxLength(511)),
	isPaket: _default(number().check(int32()), 0),
	namaJenisBarjas: nullish(string().check(trim(), maxLength(255))),
	namaMetodeBarjas: nullish(string().check(trim(), maxLength(255))),
	rkaSubGiatAktifId: uuid,
	sipdId: number().check(int32()),
	sipdUnikId: nullish(string().check(trim(), maxLength(63))),
	sipdDanaId: nullish(number().check(int32())),
	sipdJenisBarjasId: nullish(number().check(int32())),
	sipdMetodeBarjasId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatRinciKelUpsertSchema = array(SyncRkaSubGiatRinciKelItemSchema).check(
	minLength(1),
	maxLength(100)
);
