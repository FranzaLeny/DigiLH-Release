import * as z from 'zod';

export const SyncRkaSubGiatRinciKetSchema = z.object({
	id: z.uuidv7(),
	nama: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	rkaSubGiatAktifId: z.uuidv7(),
	sipdKetSubBlId: z.number(),
	sipdId: z.number().check(z.int32())
});
