import * as z from 'zod';

export const SyncSkpdSchema = z.object({
	id: z.uuidv7(),
	kode: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	nama: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	skpdId: z.uuidv7().nullable().optional(),
	singkatan: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	isSkpd: z.number().check(z.int32()).optional(),
	status: z.number().check(z.int32()).optional(),
	sipdDaerahId: z.number().check(z.int32()).nullable().optional(),
	sipdKecamatanId: z.number().check(z.int32()).nullable().optional(),
	sipdId: z.number().check(z.int32()),
	sipdSkpdId: z.number().check(z.int32()).nullable().optional(),
	sipdBidurIds: z.array(z.number().check(z.int32())).default([])
});
