import * as z from 'zod';

export const SyncRkaPendapatanSchema = z.object({
	id: z.uuidv7(),
	tahun: z.number().check(z.int32(), z.gte(2000)),
	daerahId: z.uuidv7(),
	unitId: z.uuidv7(),
	skpdId: z.uuidv7(),
	rkaSkpdId: z.uuidv7(),
	akunId: z.uuidv7(),
	uraian: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	keterangan: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	volume: z.number().check(z.nonnegative()).default(1),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	koefisien: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	nilai: z.number().check(z.nonnegative()).default(0),
	total: z.number().check(z.nonnegative()).default(0),
	volumeMurni: z.number().check(z.nonnegative()).nullable().optional(),
	sipdId: z.number().check(z.nonnegative()),
	satuanMurni: z.string().check(z.trim(), z.maxLength(63)).nullable().optional(),
	koefisienMurni: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	nilaiMurni: z.number().check(z.nonnegative()).nullable().optional(),
	totalMurni: z.number().check(z.nonnegative()).nullable().optional(),
	jadwalId: z.uuidv7(),
	jadwalMurniId: z.uuidv7().nullable().optional()
});
