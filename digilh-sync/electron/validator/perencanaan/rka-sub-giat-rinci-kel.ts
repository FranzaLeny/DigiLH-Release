import * as z from 'zod';

export const SyncRkaSubGiatRinciKelSchema = z.object({
	id: z.uuidv7(),
	nama: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	isPaket: z.number().check(z.int32()).default(0),
	namaJenisBarjas: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	namaMetodeBarjas: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	rkaSubGiatAktifId: z.uuidv7(),
	sipdId: z.number().check(z.int32()),
	sipdUnikId: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	sipdDanaId: z.number().check(z.int32()).nullable().optional(),
	sipdJenisBarjasId: z.number().check(z.int32()).nullable().optional(),
	sipdMetodeBarjasId: z.number().check(z.int32()).nullable().optional()
});
