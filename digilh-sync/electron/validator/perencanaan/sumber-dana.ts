import * as z from 'zod';

export const SyncSumberDanaSchema = z.object({
	id: z.uuidv7(),
	kodeDana: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	namaDana: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	level: z.number().check(z.int32(), z.nonnegative()).default(1),
	status: z.number().check(z.int32()).default(1),
	setInput: z.number().check(z.int32()).default(0),
	setKabKota: z.number().check(z.int32()).default(0),
	setProv: z.number().check(z.int32()).default(0),
	sipdId: z.number().check(z.int32()),
	sipdDaerahId: z.number().check(z.int32()).nullable().optional(),
	sipdJnsDanaId: z.number().check(z.int32()).nullable().optional(),
	sipdTypeDanaId: z.number().check(z.int32()).nullable().optional()
});

export const SyncMapSumberDanaTahunSchema = z.object({
	tahun: z.number().check(z.int32(), z.positive()),
	sumberDanaId: z.uuidv7()
});
