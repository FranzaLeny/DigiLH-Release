import * as z from 'zod';

export const SyncRkaSubGiatSchema = z.object({
	id: z.uuidv7(),
	kodeSubGiat: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaSubGiat: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	outputTeks: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	waktuAwal: z.number().check(z.int32()),
	waktuAkhir: z.number().check(z.int32()),

	pagu: z.number().check(z.nonnegative()).default(0),
	paguMurni: z.number().check(z.nonnegative()).default(0),
	paguIndikatif: z.number().check(z.nonnegative()).default(0),
	paguNDepan: z.number().check(z.nonnegative()).default(0),
	paguNLalu: z.number().check(z.nonnegative()).default(0),
	paguN2Depan: z.number().check(z.nonnegative()).default(0),
	paguN2Lalu: z.number().check(z.nonnegative()).default(0),
	rkpdMurni: z.number().check(z.nonnegative()).default(0),
	rkpdPak: z.number().check(z.nonnegative()).default(0),
	kuaMurni: z.number().check(z.nonnegative()).default(0),
	kuaPak: z.number().check(z.nonnegative()).default(0),

	daerahId: z.uuidv7(),
	bidurId: z.uuidv7(),
	skpdId: z.uuidv7(),
	subSkpdId: z.uuidv7(),
	programId: z.uuidv7(),
	giatId: z.uuidv7(),
	subGiatId: z.uuidv7(),
	rkaGiatId: z.uuidv7(),
	rkaSkpdId: z.uuidv7(),
	rkaGiatMurniId: z.uuidv7().nullable().optional(),
	rkaSubGiatMurniId: z.uuidv7().nullable().optional(),
	rkaSubGiatAktifId: z.uuidv7().optional(),
	rkaSkpdMurniId: z.uuidv7().nullable().optional(),

	jadwalId: z.uuidv7(),
	jadwalMurniId: z.uuidv7().nullable().optional(),

	kunciBl: z.number().check(z.int32()).default(0),
	kunciBlRinci: z.number().check(z.int32()).default(0),

	kodeUrusan: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaUrusan: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kodeBidur: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaBidur: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kodeSkpd: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaSkpd: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kodeSubSkpd: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	namaSubSkpd: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	kodeProgram: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaProgram: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kodeGiat: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaGiat: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kodeSbl: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),

	sipdDaerahId: z.number().check(z.int32()),
	sipdBidurId: z.number().check(z.int32()),
	sipdSkpdId: z.number().check(z.int32()),
	sipdSubSkpdId: z.number().check(z.int32()),
	sipdProgramId: z.number().check(z.int32()),
	sipdGiatId: z.number().check(z.int32()),
	sipdSubGiatId: z.number().check(z.int32()),
	sipdBlId: z.number().check(z.int32()),
	sipdSubBlId: z.number().check(z.int32())
});

export const SyncRkaSubGiatDanaSchema = z.object({
	id: z.uuidv7(),
	pagu: z.number().check(z.nonnegative()).default(0),
	nama: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	kode: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	rkaSubGiatId: z.uuidv7(),
	sumberDanaId: z.uuidv7(),
	sipdId: z.number().check(z.int32()),
	sipdSumberDanaId: z.number().check(z.int32())
});

export const SyncRkaSubGiatLabelSchema = z.object({
	id: z.uuidv7(),
	rkaSubGiatId: z.uuidv7(),
	namaLabelPusat: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	namaLabelProv: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	namaLabelKabKota: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	sipdId: z.number().check(z.int32()),
	sipdLabelPusatId: z.number().check(z.int32()).nullable().optional(),
	sipdLabelProvId: z.number().check(z.int32()).nullable().optional(),
	sipdLabelKabKotaId: z.number().check(z.int32()).nullable().optional()
});

export const SyncRkaSubGiatLokasiSchema = z.object({
	id: z.uuidv7(),
	rkaSubGiatId: z.uuidv7(),
	namaKabKota: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	namaCamat: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	namaLurah: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	kabKotaId: z.uuidv7().nullable().optional(),
	camatId: z.uuidv7().nullable().optional(),
	lurahId: z.uuidv7().nullable().optional(),
	sipdId: z.number().check(z.int32()),
	sipdKabKotaId: z.number().check(z.int32()).nullable().optional(),
	sipdCamatId: z.number().check(z.int32()).nullable().optional(),
	sipdLurahId: z.number().check(z.int32()).nullable().optional()
});

export const SyncRkaSubGiatOutputSchema = z.object({
	id: z.uuidv7(),
	rkaSubGiatId: z.uuidv7(),
	tolakUkur: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	target: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)).nullable().optional(),
	targetTeks: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	tolakUkurSub: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	targetSub: z.number().check(z.int32()).nullable().optional(),
	satuanSub: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)).nullable().optional(),
	targetSubTeks: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	sipdId: z.number().check(z.int32())
});

export const SyncRkaSubGiatTagSchema = z.object({
	id: z.uuidv7(),
	rkaSubGiatId: z.uuidv7(),
	tag: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	sipdId: z.number().check(z.int32())
});
