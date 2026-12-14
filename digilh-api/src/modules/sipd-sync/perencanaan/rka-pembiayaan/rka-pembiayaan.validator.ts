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

import type { SyncRkaPembiayaanItem } from './rka-pembiayaan.model';

const uuid = uuidv7();

export const SyncRkaPembiayaanItemSchema: ZodMiniType<SyncRkaPembiayaanItem> = object({
	id: uuid,
	tahun: number().check(int32(), minimum(2000)),
	daerahId: uuid,
	akunId: uuid,
	uraian: string().check(trim(), minLength(1), maxLength(511)),
	keterangan: nullish(string().check(trim(), maxLength(511))),
	volume: _default(number().check(minimum(0)), 1),
	satuan: string().check(trim(), minLength(1), maxLength(63)),
	koefisien: nullish(string().check(trim(), maxLength(255))),
	nilai: _default(number().check(minimum(0)), 0),
	total: _default(number().check(minimum(0)), 0),
	murni: _default(number().check(minimum(0)), 0),
	unitId: uuid,
	skpdId: uuid,
	rkaSkpdId: uuid,
	jadwalId: uuid,
	jadwalMurniId: nullish(uuid),
	sipdId: number().check(int32()),
	sipdIdUnik: nullish(string().check(trim(), maxLength(255))),
	sipdDaerahId: number().check(int32()),
	sipdUnitId: number().check(int32()),
	sipdAkunId: number().check(int32()),
	sipdJadwalId: number().check(int32())
});

export const SyncRkaPembiayaanUpsertSchema = array(SyncRkaPembiayaanItemSchema).check(
	minLength(1),
	maxLength(100)
);
