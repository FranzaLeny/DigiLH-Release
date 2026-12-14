import {
	_default,
	array,
	coerce,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nonnegative,
	nullish,
	number,
	object,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncItem } from './jadwal.model';

// Reusable fields matching the spec (from sipd-sync base or defined here)
export const tahunField = number().check(int32(), minimum(2020), maximum(2035));

export const sipdIdField = number().check(int32());
export const jadwalIdField = string().check(trim(), maxLength(36));

export const SyncItemSchema: ZodMiniType<SyncItem> = object({
	id: uuidv7(),
	tahun: tahunField,
	isPerubahan: int32().check(nonnegative()),
	geserKhusus: int32(),
	namaSubTahap: string().check(trim(), minLength(1), maxLength(255)),
	namaTahap: nullish(string().check(trim(), minLength(1), maxLength(255))),
	tahapId: uuidv7(),
	waktuMulai: coerce.date(),
	waktuSelesai: coerce.date(),
	sipdId: int32(),
	status: int32(),
	sipdJadwalPenatausahaanId: nullish(int32()),
	sipdJadwalPenatausahaan: nullish(string().check(trim(), minLength(1), maxLength(255))),
	isSipd: _default(int32(), 1)
});

export const SyncUpsertSchema = array(SyncItemSchema).check(minLength(1), maxLength(100));
