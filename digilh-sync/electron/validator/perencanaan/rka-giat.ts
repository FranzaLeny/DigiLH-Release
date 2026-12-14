import * as z from 'zod';

export const SyncRkaGiatSchema = z.object({
	id: z.uuidv7(),
	sipdBlId: z.number().check(z.int32(), z.positive()).nullable().optional(),
	giatId: z.uuidv7(),
	kodeBl: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	sasaran: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	jadwalId: z.uuidv7()
});

export const SyncRkaGiatCapaianSchema = z.object({
	id: z.uuidv7(),
	rkaGiatId: z.uuidv7(),
	tolakUkur: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	target: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	targetTeks: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	kodeRpjm: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	sipdId: z.number().check(z.int32())
});

export const SyncRkaGiatOutputSchema = z.object({
	id: z.uuidv7(),
	rkaGiatId: z.uuidv7(),
	tolakUkur: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	target: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	targetTeks: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	kodeRpjm: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	kodeRenstra: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	sipdId: z.number().check(z.int32()).nullable().optional()
});

export const SyncRkaGiatHasilSchema = z.object({
	id: z.uuidv7(),
	rkaGiatId: z.uuidv7(),
	tolakUkur: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	target: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable().optional(),
	targetTeks: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)).nullable().optional(),
	sipdId: z.number().check(z.int32()).nullable().optional()
});
