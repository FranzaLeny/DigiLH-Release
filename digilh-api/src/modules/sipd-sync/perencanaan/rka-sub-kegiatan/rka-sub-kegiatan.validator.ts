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
	optional,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import type {
	SyncRkaSubGiatDanaItem,
	SyncRkaSubGiatItem,
	SyncRkaSubGiatLabelItem,
	SyncRkaSubGiatLokasiItem,
	SyncRkaSubGiatOutputItem,
	SyncRkaSubGiatTagItem
} from './rka-sub-kegiatan.model';

const uuid = uuidv7();

export const SyncRkaSubGiatItemSchema: ZodMiniType<SyncRkaSubGiatItem> = object({
	id: uuid,
	kodeSubGiat: string().check(trim(), minLength(1), maxLength(63)),
	namaSubGiat: string().check(trim(), minLength(1), maxLength(511)),
	outputTeks: nullish(string().check(trim(), maxLength(511))),
	waktuAwal: number().check(int32()),
	waktuAkhir: number().check(int32()),

	pagu: _default(number().check(minimum(0)), 0),
	paguMurni: _default(number().check(minimum(0)), 0),
	paguIndikatif: _default(number().check(minimum(0)), 0),
	paguNDepan: _default(number().check(minimum(0)), 0),
	paguNLalu: _default(number().check(minimum(0)), 0),
	paguN2Depan: _default(number().check(minimum(0)), 0),
	paguN2Lalu: _default(number().check(minimum(0)), 0),
	rkpdMurni: _default(number().check(minimum(0)), 0),
	rkpdPak: _default(number().check(minimum(0)), 0),
	kuaMurni: _default(number().check(minimum(0)), 0),
	kuaPak: _default(number().check(minimum(0)), 0),

	daerahId: uuid,
	bidurId: uuid,
	skpdId: uuid,
	subSkpdId: uuid,
	programId: uuid,
	giatId: uuid,
	subGiatId: uuid,
	rkaGiatId: uuid,
	rkaSkpdId: uuid,
	rkaGiatMurniId: nullish(uuid),
	rkaSubGiatMurniId: nullish(uuid),
	rkaSubGiatAktifId: optional(uuid),
	rkaSkpdMurniId: nullish(uuid),

	jadwalId: uuid,
	jadwalMurniId: nullish(uuid),

	kunciBl: _default(number().check(int32()), 0),
	kunciBlRinci: _default(number().check(int32()), 0),

	kodeUrusan: string().check(trim(), minLength(1), maxLength(63)),
	namaUrusan: string().check(trim(), minLength(1), maxLength(511)),
	kodeBidur: string().check(trim(), minLength(1), maxLength(63)),
	namaBidur: string().check(trim(), minLength(1), maxLength(511)),
	kodeSkpd: string().check(trim(), minLength(1), maxLength(63)),
	namaSkpd: string().check(trim(), minLength(1), maxLength(511)),
	kodeSubSkpd: nullish(string().check(trim(), maxLength(63))),
	namaSubSkpd: nullish(string().check(trim(), maxLength(511))),
	kodeProgram: string().check(trim(), minLength(1), maxLength(63)),
	namaProgram: string().check(trim(), minLength(1), maxLength(511)),
	kodeGiat: string().check(trim(), minLength(1), maxLength(63)),
	namaGiat: string().check(trim(), minLength(1), maxLength(511)),
	kodeSbl: string().check(trim(), minLength(1), maxLength(63)),

	sipdDaerahId: nullish(number().check(int32())),
	sipdBidurId: nullish(number().check(int32())),
	sipdSkpdId: nullish(number().check(int32())),
	sipdSubSkpdId: nullish(number().check(int32())),
	sipdProgramId: nullish(number().check(int32())),
	sipdGiatId: nullish(number().check(int32())),
	sipdSubGiatId: nullish(number().check(int32())),
	sipdBlId: nullish(number().check(int32())),
	sipdSubBlId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatUpsertSchema = array(SyncRkaSubGiatItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSubGiatDanaItemSchema: ZodMiniType<SyncRkaSubGiatDanaItem> = object({
	id: uuid,
	pagu: _default(number().check(minimum(0)), 0),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	kode: string().check(trim(), minLength(1), maxLength(255)),
	rkaSubGiatId: uuid,
	sumberDanaId: uuid,
	sipdId: number().check(int32()),
	sipdSumberDanaId: number().check(int32())
});

export const SyncRkaSubGiatDanaUpsertSchema = array(SyncRkaSubGiatDanaItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSubGiatLabelItemSchema: ZodMiniType<SyncRkaSubGiatLabelItem> = object({
	id: uuid,
	rkaSubGiatId: uuid,
	namaLabelPusat: nullish(string().check(trim(), maxLength(511))),
	namaLabelProv: nullish(string().check(trim(), maxLength(511))),
	namaLabelKabKota: nullish(string().check(trim(), maxLength(511))),
	sipdId: nullish(number().check(int32())),
	sipdLabelPusatId: nullish(number().check(int32())),
	sipdLabelProvId: nullish(number().check(int32())),
	sipdLabelKabKotaId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatLabelUpsertSchema = array(SyncRkaSubGiatLabelItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSubGiatLokasiItemSchema: ZodMiniType<SyncRkaSubGiatLokasiItem> = object({
	id: uuid,
	rkaSubGiatId: uuid,
	namaKabKota: nullish(string().check(trim(), maxLength(255))),
	namaCamat: nullish(string().check(trim(), maxLength(255))),
	namaLurah: nullish(string().check(trim(), maxLength(255))),
	kabKotaId: nullish(uuid),
	camatId: nullish(uuid),
	lurahId: nullish(uuid),
	sipdId: nullish(number().check(int32())),
	sipdKabKotaId: nullish(number().check(int32())),
	sipdCamatId: nullish(number().check(int32())),
	sipdLurahId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatLokasiUpsertSchema = array(SyncRkaSubGiatLokasiItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSubGiatOutputItemSchema: ZodMiniType<SyncRkaSubGiatOutputItem> = object({
	id: uuid,
	rkaSubGiatId: uuid,
	tolakUkur: nullish(string().check(trim(), minLength(1), maxLength(511))),
	target: nullish(string().check(trim(), minLength(1), maxLength(255))),
	satuan: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	tolakUkurSub: nullish(string().check(trim(), minLength(1), maxLength(511))),
	targetSub: nullish(number().check(int32())),
	satuanSub: nullish(string().check(trim(), minLength(1), maxLength(63))),
	targetSubTeks: nullish(string().check(trim(), minLength(1), maxLength(511))),
	sipdId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatOutputUpsertSchema = array(SyncRkaSubGiatOutputItemSchema).check(
	minLength(1),
	maxLength(100)
);

export const SyncRkaSubGiatTagItemSchema: ZodMiniType<SyncRkaSubGiatTagItem> = object({
	id: uuid,
	rkaSubGiatId: uuid,
	tag: nullish(string().check(trim(), minLength(1), maxLength(255))),
	sipdId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatTagUpsertSchema = array(SyncRkaSubGiatTagItemSchema).check(
	minLength(1),
	maxLength(100)
);
