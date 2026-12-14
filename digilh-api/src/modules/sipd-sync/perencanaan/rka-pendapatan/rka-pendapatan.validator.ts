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
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncRkaPendapatanItem } from './rka-pendapatan.model';

const uuid = uuidv7();

export const SyncRkaPendapatanItemSchema: ZodMiniType<SyncRkaPendapatanItem> = object({
	id: uuid,
	tahun: number().check(int32(), minimum(2000)),
	daerahId: uuid,
	unitId: uuid,
	skpdId: uuid,
	rkaSkpdId: uuid,
	akunId: uuid,
	uraian: string().check(trim(), minLength(1), maxLength(511)),
	keterangan: nullish(string().check(trim(), maxLength(511))),
	volume: _default(number().check(minimum(0)), 1),
	satuan: string().check(trim(), minLength(1), maxLength(63)),
	koefisien: string().check(trim(), minLength(1), maxLength(255)),
	nilai: _default(number().check(minimum(0)), 0),
	total: _default(number().check(minimum(0)), 0),
	volumeMurni: nullish(number().check(minimum(0))),
	sipdId: number().check(int32()),
	satuanMurni: nullish(string().check(trim(), maxLength(63))),
	koefisienMurni: nullish(string().check(trim(), maxLength(255))),
	nilaiMurni: nullish(number().check(minimum(0))),
	totalMurni: nullish(number().check(minimum(0))),
	jadwalId: uuid,
	jadwalMurniId: nullish(uuid)
});

export const SyncRkaPendapatanUpsertSchema = array(SyncRkaPendapatanItemSchema).check(
	minLength(1),
	maxLength(100)
);
