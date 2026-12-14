import * as z from 'zod';

export const SyncDaerahSchema = z.object({
	id: z.uuidv7(),
	namaDaerah: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	level: z.number().check(z.int32()),
	propId: z.uuidv7().nullable().optional(),
	kabKotaId: z.uuidv7().nullable().optional(),
	camatId: z.uuidv7().nullable().optional(),
	lurahId: z.uuidv7().nullable().optional(),
	sipdIdProp: z.number().check(z.int32()).nullable().optional(),
	sipdIdKabKota: z.number().check(z.int32()).nullable().optional(),
	sipdIdCamat: z.number().check(z.int32()).nullable().optional(),
	sipdIdLurah: z.number().check(z.int32()).nullable().optional(),
	isDesa: z.number().check(z.int32()).optional()
});
