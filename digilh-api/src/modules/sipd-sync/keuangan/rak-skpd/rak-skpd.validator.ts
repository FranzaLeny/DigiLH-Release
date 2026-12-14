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

import type { SyncRakSkpdItem } from './rak-skpd.model';

export const tahunField = number().check(int32(), minimum(2020), maximum(2035));
const uuid = uuidv7();

export const SyncRakSkpdItemSchema: ZodMiniType<SyncRakSkpdItem> = object({
	daerahId: uuid,
	skpdId: uuid,
	jadwalId: uuid,
	kodeSkpd: string().check(trim(), minLength(1), maxLength(127)),
	namaSkpd: string().check(trim(), minLength(1), maxLength(511)),
	nilai: _default(number(), 0),
	nilaiRak: _default(number(), 0),
	status: _default(number().check(int32()), 0),
	tahun: tahunField,
	sipdJadwalId: nullish(number().check(int32())),
	sipdDaerahId: nullish(number().check(int32())),
	sipdSkpdId: nullish(number().check(int32()))
});

export const SyncRakSkpdUpsertSchema = array(SyncRakSkpdItemSchema).check(
	minLength(1),
	maxLength(500)
);
