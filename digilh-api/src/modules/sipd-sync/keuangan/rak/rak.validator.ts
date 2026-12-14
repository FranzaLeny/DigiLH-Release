import {
	_default,
	array,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	number,
	object,
	optional,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncRakItem } from './rak.model';

// Reusable fields matching the spec (from sipd-sync base or defined here)
export const tahunField = number().check(int32(), minimum(2020), maximum(2035));
const uuid = uuidv7();
export const sipdIdField = number().check(int32());
export const jadwalIdField = string().check(trim(), maxLength(36));

export const SyncRakItemSchema: ZodMiniType<SyncRakItem> = object({
	tahun: tahunField,
	daerahId: uuid,
	sipdId: sipdIdField,
	sipdAkunId: optional(number().check(int32())),
	kodeAkun: string().check(trim(), minLength(1), maxLength(127)),
	kodeUrusan: string().check(trim(), minLength(1), maxLength(127)),
	kodeBidangUrusan: string().check(trim(), minLength(1), maxLength(127)),
	kodeGiat: string().check(trim(), minLength(1), maxLength(127)),
	kodeProgram: string().check(trim(), minLength(1), maxLength(127)),
	kodeSkpd: string().check(trim(), minLength(1), maxLength(127)),
	kodeSubGiat: string().check(trim(), minLength(1), maxLength(127)),
	kodeSubSkpd: string().check(trim(), maxLength(127)),
	namaAkun: string().check(trim(), maxLength(511)),
	namaUrusan: string().check(trim(), maxLength(511)),
	namaBidangUrusan: string().check(trim(), maxLength(511)),
	namaGiat: string().check(trim(), maxLength(511)),
	namaProgram: string().check(trim(), maxLength(511)),
	namaSkpd: string().check(trim(), maxLength(511)),
	namaSubGiat: string().check(trim(), maxLength(511)),
	namaSubSkpd: string().check(trim(), maxLength(511)),
	nilai: _default(number(), 0),
	nilaiRak: _default(number(), 0),
	rak: _default(array(number()), []),

	// Foreign keys internal, opsional karena aplikasi mungkin tidak mengirim lengkap
	// Jika dari sisi aplikasi menjamin mengirim ini, kita bisa buat mandatory
	skpdId: uuid,
	subSkpdId: uuid,
	subGiatId: uuid,
	rkaSubGiatId: uuid,
	rkaSubGiatAktifId: uuid,
	jadwalId: uuid,
	akunId: uuid
});

export const SyncRakUpsertSchema = array(SyncRakItemSchema).check(minLength(1), maxLength(100));
