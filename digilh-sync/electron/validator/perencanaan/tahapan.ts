import * as z from 'zod';

export const SyncTahapanSchema = z.object({
	id: z.uuidv7(),
	namaTahap: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	statusTahap: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	tipeTahap: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	status: z.number().check(z.int32()).optional()
});
