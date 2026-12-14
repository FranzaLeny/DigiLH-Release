import * as z from 'zod';

export const SyncRkaSkpdSchema = z.object({
	id: z.uuidv7(),
	tahun: z.number().check(z.int32(), z.positive()),
	daerahId: z.uuidv7(),
	skpdId: z.uuidv7(),
	unitId: z.uuidv7(),
	tapdId: z.uuidv7().nullable().optional(),
	batasanPagu: z.number().check(z.nonnegative()).default(0),
	paguMurni: z.number().check(z.nonnegative()).nullable().optional(),
	pagu: z.number().check(z.nonnegative()).nullable().optional(),
	jadwalId: z.uuidv7(),
	jadwalMurniId: z.uuidv7().nullable().optional()
});
