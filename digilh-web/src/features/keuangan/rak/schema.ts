import { array, boolean, number, object, optional, string, type infer as zInfer } from 'zod/mini';

export const laporanRakItemSchema = object({
	id: string(),
	isGroup: boolean(),
	jadwalId: string(),
	kodeAkun: string(),
	kodeGiat: optional(string()),
	kodeProgram: optional(string()),
	kodeSkpd: optional(string()),
	kodeSubGiat: optional(string()),
	kodeSubSkpd: optional(string()),
	namaAkun: string(),
	namaSubGiat: optional(string()),
	nilai: number(),
	nilaiRak: number(),
	rak: array(number()),
	spj: object({ realisasi: array(number()), nilaiRealisasi: number() }),
	subGiatId: string()
});

export const laporanRakGroupSchema = object({
	subGiatId: string(),
	laporan: array(laporanRakItemSchema),
	urusan: optional(string()),
	bidangUrusan: optional(string()),
	skpd: optional(string()),
	subSkpd: optional(string()),
	program: optional(string()),
	kegiatan: optional(string()),
	subKegiatan: optional(string()),
	nilaiAnggaran: optional(number()),
	tahun: optional(number()),
	isPerubahan: optional(number())
});

export const laporanRakResponseSchema = object({ items: array(laporanRakGroupSchema) });

export type LaporanRakItem = zInfer<typeof laporanRakItemSchema>;
export type LaporanRakGroup = zInfer<typeof laporanRakGroupSchema>;
export type LaporanRakResponse = zInfer<typeof laporanRakResponseSchema>;
