import { array, boolean, number, object, record, string, type infer as zInfer } from 'zod/mini';

export const laporanSpjItemSchema = object({
	level: number(),
	kodeUrut: string(),
	isGroup: boolean(),
	anggaran: array(number()),
	sisa: array(number()),
	realisasi: array(number()),
	lsGaji: array(number()),
	lsLain: array(number()),
	upGuTu: array(number()),
	realisasiTotal: array(number()),
	lsGajiTotal: array(number()),
	lsLainTotal: array(number()),
	upGuTuTotal: array(number()),
	kode: string(),
	uraian: string(),
	pagu: number()
});

export const laporanSpjGroupSchema = object({
	namaSkpd: string(),
	kodeSkpd: string(),
	nipKepalaSkpd: string(),
	jabatanKepalaSkpd: string(),
	pangkatKepalaSkpd: string(),
	spj: record(string(), array(laporanSpjItemSchema))
});

export const laporanSpjResponseSchema = object({ items: laporanSpjGroupSchema });

export type LaporanSpjItem = zInfer<typeof laporanSpjItemSchema>;
export type LaporanSpjGroup = zInfer<typeof laporanSpjGroupSchema>;
export type LaporanSpjResponse = zInfer<typeof laporanSpjResponseSchema>;
