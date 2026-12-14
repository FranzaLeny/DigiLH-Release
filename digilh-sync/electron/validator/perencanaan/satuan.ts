import * as z from 'zod';

export const SyncSatuanSchema = z.object({
	id: z.uuidv7(),
	namaSatuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	sipdId: z.number().check(z.int32()),
	status: z.number().check(z.int32()).optional()
});
