import * as z from 'zod';

export const SyncSpjSchema = z.object({
	skpdId: z.uuidv7(),
	tahun: z.number().check(z.int32(), z.positive()),
	uraian: z.string().check(z.trim(), z.minLength(1), z.maxLength(511)),
	kode: z.string().check(z.trim(), z.maxLength(127)).nullish(),
	kodeUrut: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	kodeSubSkpd: z.string().check(z.trim(), z.maxLength(127)).nullish(),
	kodeSubGiat: z.string().check(z.trim(), z.maxLength(127)).nullish(),
	pagu: z.number().default(0),
	anggaran: z.array(z.number()).default([]),
	sisa: z.array(z.number()).default([]),
	realisasi: z.array(z.number()).default([]),
	lsGaji: z.array(z.number()).default([]),
	lsLain: z.array(z.number()).default([]),
	upGuTu: z.array(z.number()).default([]),
	realisasiTotal: z.array(z.number()).default([]),
	lsGajiTotal: z.array(z.number()).default([]),
	lsLainTotal: z.array(z.number()).default([]),
	upGuTuTotal: z.array(z.number()).default([])
});
