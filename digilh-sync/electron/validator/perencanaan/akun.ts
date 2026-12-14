import * as z from 'zod';

export const SyncAkunSchema = z.object({
	id: z.uuidv7(),
	parentId: z.uuidv7().nullable().optional(),
	sipdId: z.number().check(z.int32()),
	kodeAkun: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaAkun: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	sipdDaerahId: z.number().check(z.int32()).nullable().optional(),
	sipdJnsDanaId: z.number().check(z.int32()).nullable().optional(),
	level: z.number().check(z.int32(), z.positive(), z.lte(7)),
	deskripsi: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),

	isBagiHasil: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBankeuKhusus: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBankeuUmum: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBarjas: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBl: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBos: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBtt: z.number().check(z.int32(), z.nonnegative()).optional(),
	isBunga: z.number().check(z.int32(), z.nonnegative()).optional(),
	isGajiAsn: z.number().check(z.int32(), z.nonnegative()).optional(),
	isHibahBrg: z.number().check(z.int32(), z.nonnegative()).optional(),
	isHibahUang: z.number().check(z.int32(), z.nonnegative()).optional(),
	isLocked: z.number().check(z.int32(), z.nonnegative()).optional(),
	isModalTanah: z.number().check(z.int32(), z.nonnegative()).optional(),
	isPembiayaan: z.number().check(z.int32(), z.nonnegative()).optional(),
	isPendapatan: z.number().check(z.int32(), z.nonnegative()).optional(),
	isSosialBrg: z.number().check(z.int32(), z.nonnegative()).optional(),
	isSosialUang: z.number().check(z.int32(), z.nonnegative()).optional(),
	isSubsidi: z.number().check(z.int32(), z.nonnegative()).optional(),
	isTkdn: z.number().check(z.int32(), z.nonnegative()).optional(),

	setInput: z.number().check(z.int32(), z.nonnegative()).optional(),
	setKabKota: z.number().check(z.int32(), z.nonnegative()).optional(),
	setLokus: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	setProv: z.number().check(z.int32(), z.nonnegative()).optional()
});

export const SyncMapAkunTahunSchema = z.object({
	tahun: z.number().check(z.int32(), z.positive()),
	akunId: z.uuidv7()
});
