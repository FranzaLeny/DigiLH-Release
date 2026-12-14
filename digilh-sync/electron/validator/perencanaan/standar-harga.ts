import * as z from 'zod';

export const SyncStandarHargaSchema = z.object({
	id: z.uuidv7(),
	harga: z.number().check(z.nonnegative()).default(0),
	kelompok: z.number().check(z.int32()),
	kodeKelStandarHarga: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	kodeStandarHarga: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaKelStandarHarga: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	namaStandarHarga: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	nilaiTkdn: z.number().check(z.nonnegative()).default(0),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	tahun: z.number().check(z.int32(), z.positive()),
	tipeStandarHarga: z.string().check(z.trim(), z.minLength(1), z.maxLength(31)),
	status: z.number().check(z.int32()).optional(),
	isPdn: z.number().check(z.int32()).default(1),
	isSipd: z.number().check(z.int32()).default(1),
	spek: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	sipdId: z.number().check(z.int32()),
	sipdDaerahId: z.number().check(z.int32()).nullable().optional(),
	sipdKelStandarHargaId: z.number().check(z.int32()).nullable().optional()
});

export const SyncMapStandarHargaAkunSchema = z.object({
	standarHargaId: z.uuidv7(),
	akunId: z.uuidv7()
});
