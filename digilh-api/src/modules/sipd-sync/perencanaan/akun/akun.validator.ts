import {
	array,
	int32,
	maximum,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	number,
	object,
	optional,
	positive,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type { SyncAkunItem, SyncMapAkunTahunItem } from './akun.model';

const uuid = uuidv7();

export const SyncAkunItemSchema: ZodMiniType<SyncAkunItem> = object({
	id: uuid,
	parentId: nullish(uuid),
	sipdId: number().check(int32()),
	kodeAkun: string().check(trim(), minLength(1), maxLength(63)),
	namaAkun: string().check(trim(), minLength(1), maxLength(511)),
	sipdDaerahId: nullish(number().check(int32())),
	sipdJnsDanaId: nullish(number().check(int32())),
	level: number().check(int32(), positive(), maximum(7)),
	deskripsi: nullish(string().check(trim(), maxLength(255))),

	isBagiHasil: optional(number().check(int32(), nonnegative())),
	isBankeuKhusus: optional(number().check(int32(), nonnegative())),
	isBankeuUmum: optional(number().check(int32(), nonnegative())),
	isBarjas: optional(number().check(int32(), nonnegative())),
	isBl: optional(number().check(int32(), nonnegative())),
	isBos: optional(number().check(int32(), nonnegative())),
	isBtt: optional(number().check(int32(), nonnegative())),
	isBunga: optional(number().check(int32(), nonnegative())),
	isGajiAsn: optional(number().check(int32(), nonnegative())),
	isHibahBrg: optional(number().check(int32(), nonnegative())),
	isHibahUang: optional(number().check(int32(), nonnegative())),
	isLocked: optional(number().check(int32(), nonnegative())),
	isModalTanah: optional(number().check(int32(), nonnegative())),
	isPembiayaan: optional(number().check(int32(), nonnegative())),
	isPendapatan: optional(number().check(int32(), nonnegative())),
	isSosialBrg: optional(number().check(int32(), nonnegative())),
	isSosialUang: optional(number().check(int32(), nonnegative())),
	isSubsidi: optional(number().check(int32(), nonnegative())),
	isTkdn: optional(number().check(int32(), nonnegative())),

	setInput: optional(number().check(int32(), nonnegative())),
	setKabKota: optional(number().check(int32(), nonnegative())),
	setLokus: nullish(string().check(trim(), maxLength(63))),
	setProv: optional(number().check(int32(), nonnegative()))
});

export const SyncAkunUpsertSchema = array(SyncAkunItemSchema).check(minLength(1), maxLength(100));

export const SyncMapAkunTahunItemSchema: ZodMiniType<SyncMapAkunTahunItem> = object({
	tahun: number().check(int32(), positive()),
	akunId: uuid
});

export const SyncMapAkunTahunUpsertSchema = array(SyncMapAkunTahunItemSchema).check(
	minLength(1),
	maxLength(100)
);
