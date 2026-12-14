import * as z from 'zod';

export const SyncRkaSubGiatRinciSchema = z.object({
	id: z.uuidv7(),
	jenisBl: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	kodeAkun: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	isLokusAkun: z.number().check(z.int32()).nullable().optional(),
	lokusAkunTeks: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),

	kuaMurni: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	kuaPak: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),

	standarHargaId: z.uuidv7().nullable().optional(),
	kodeStandarHarga: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	namaStandarHarga: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	namaStandarNfs: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	namaJenisUsul: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	namaUsulan: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),

	koefisien: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	koefisienMurni: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),

	spek: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	sat1: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	sat2: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	sat3: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	sat4: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),

	vol1: z.number().nullable().optional(),
	vol2: z.number().nullable().optional(),
	vol3: z.number().nullable().optional(),
	vol4: z.number().nullable().optional(),
	volume: z.number().nullable().optional(),
	volumeMurni: z.number().nullable().optional(),

	hargaSatuan: z.number().check(z.nonnegative()).default(0),
	hargaSatuanMurni: z.number().check(z.nonnegative()).default(0),
	pajak: z.number().check(z.nonnegative()).default(0),
	pajakMurni: z.number().check(z.nonnegative()).default(0),
	totalHarga: z.number().check(z.nonnegative()).default(0),
	totalHargaMurni: z.number().check(z.nonnegative()).default(0),

	setSisaKontrak: z.number().check(z.int32()).default(0),
	sshLocked: z.number().check(z.int32()).default(0),

	akunId: z.uuidv7(),
	rkaSubGiatId: z.uuidv7(),
	kelompokId: z.uuidv7(),
	keteranganId: z.uuidv7(),
	rkaSubGiatDanaId: z.uuidv7().nullable(),

	sipdId: z.number().check(z.int32()),
	sipdUnikId: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	sipdAkunId: z.number().check(z.int32()),
	sipdDanaId: z.number().check(z.int32()),
	sipdStandarHargaId: z.number().check(z.int32()).nullish(),
	sipdBltId: z.number().check(z.int32()).nullish(),
	sipdJenisUsulId: z.number().check(z.int32()).nullish(),
	sipdStandarNfsId: z.number().check(z.int32()).nullish(),
	sipdUsulanId: z.number().check(z.int32()).nullish()
});
