import {
	_default,
	array,
	int32,
	maximum,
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

import type { SyncSpjItem } from './spj.model';

export const tahunField = number().check(int32(), minimum(2020), maximum(2035));
const uuid = uuidv7();

export const SyncSpjItemSchema: ZodMiniType<SyncSpjItem> = object({
	skpdId: uuid,
	tahun: tahunField,
	uraian: string().check(trim(), minLength(1), maxLength(511)),
	kode: nullish(string().check(trim(), maxLength(127))),
	kodeUrut: string().check(trim(), minLength(1), maxLength(255)),
	kodeSubSkpd: nullish(string().check(trim(), maxLength(127))),
	kodeSubGiat: nullish(string().check(trim(), maxLength(127))),
	pagu: _default(number(), 0),
	anggaran: _default(array(number()), []),
	sisa: _default(array(number()), []),
	realisasi: _default(array(number()), []),
	lsGaji: _default(array(number()), []),
	lsLain: _default(array(number()), []),
	upGuTu: _default(array(number()), []),
	realisasiTotal: _default(array(number()), []),
	lsGajiTotal: _default(array(number()), []),
	lsLainTotal: _default(array(number()), []),
	upGuTuTotal: _default(array(number()), [])
});

export const SyncSpjUpsertSchema = array(SyncSpjItemSchema).check(minLength(1), maxLength(100));
