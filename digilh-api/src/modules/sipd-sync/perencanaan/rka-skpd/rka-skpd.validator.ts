import {
	_default,
	array,
	int32,
	maxLength,
	minimum,
	minLength,
	nullish,
	number,
	object,
	positive,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncRkaSkpdItem, SyncRkaSkpdKepalaItem } from './rka-skpd.model';

const uuid = uuidv7();

export const SyncRkaSkpdItemSchema: ZodMiniType<SyncRkaSkpdItem> = object({
	id: uuid,
	tahun: number().check(int32(), positive()),
	daerahId: uuid,
	skpdId: uuid,
	unitId: uuid,
	tapdId: nullish(uuid),
	batasanPagu: _default(number().check(minimum(0)), 0),
	paguMurni: nullish(number().check(minimum(0))),
	pagu: nullish(number().check(minimum(0))),
	jadwalId: uuid,
	jadwalMurniId: nullish(uuid)
});

export const SyncRkaSkpdUpsertSchema = array(SyncRkaSkpdItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSkpdKepalaItemSchema: ZodMiniType<SyncRkaSkpdKepalaItem> = object({
	id: uuid,
	rkaSkpdId: uuid,
	skpdId: nullish(uuid),
	subSkpdId: nullish(uuid),
	kepalaSkpdPegawaiId: nullish(uuid),
	jabatanKepalaSkpd: string().check(trim(), minLength(1), maxLength(127)),
	namaKepalaSkpd: string().check(trim(), minLength(1), maxLength(127)),
	nipKepalaSkpd: string().check(trim(), minLength(1), maxLength(63)),
	pangkatKepalaSkpd: nullish(string().check(trim(), maxLength(127)))
});

export const SyncRkaSkpdKepalaUpsertSchema = array(SyncRkaSkpdKepalaItemSchema).check(
	minLength(1),
	maxLength(100)
);
