import * as z from 'zod';

export const SyncRkaPembiayaanSchema = z.object({
	id: z.uuidv7(),
	tahun: z.number().check(z.int32(), z.gte(2000)),
	daerahId: z.uuidv7(),
	akunId: z.uuidv7(),
	uraian: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	keterangan: z.string().check(z.trim(), z.maxLength(511)).nullable().optional(),
	volume: z.number().check(z.nonnegative()).default(1),
	satuan: z.string().check(z.trim(), z.minLength(1), z.maxLength(63)),
	koefisien: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	nilai: z.number().check(z.nonnegative()).default(0),
	total: z.number().check(z.nonnegative()).default(0),
	murni: z.number().check(z.nonnegative()).default(0),
	tipePembiayaan: z.enum(['penerimaan', 'pengeluaran']),
	unitId: z.uuidv7(),
	skpdId: z.uuidv7(),
	rkaSkpdId: z.uuidv7(),
	jadwalId: z.uuidv7(),
	jadwalMurniId: z.uuidv7().nullable().optional(),
	sipdId: z.number().check(z.int32()),
	sipdIdUnik: z.string().check(z.trim(), z.maxLength(255)).nullable().optional(),
	sipdDaerahId: z.number().check(z.int32()).nullable().optional(),
	sipdUnitId: z.number().check(z.int32()).nullable().optional(),
	sipdAkunId: z.number().check(z.int32()).nullable().optional(),
	sipdJadwalId: z.number().check(z.int32()).nullable().optional()
});
