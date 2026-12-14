import * as z from 'zod';

export const SyncDpaRegisterSchema = z.object({
	sipdJadwalId: z.number().check(z.int32()).nullish(),
	sipdDaerahId: z.number().check(z.int32()).nullish(),
	sipdSkpdId: z.number().check(z.int32()).nullish(),
	jadwalId: z.uuidv7(),
	skpdId: z.uuidv7(),
	daerahId: z.uuidv7(),
	nomorDpa: z.string().check(z.trim(), z.minLength(1), z.maxLength(255))
});
