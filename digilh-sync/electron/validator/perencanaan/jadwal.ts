import * as z from 'zod';

export const SyncJadwalSchema = z.object({
	id: z.uuidv7(),
	tahun: z.number().check(z.int32(), z.nonnegative()),
	isPerubahan: z.number().check(z.int32(), z.nonnegative()),
	geserKhusus: z.number().check(z.int32()),
	namaSubTahap: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
	namaTahap: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).nullable(),
	tahapId: z.uuidv7(),
	waktuMulai: z.coerce.date(),
	waktuSelesai: z.coerce.date(),
	sipdId: z.number().check(z.int32()),
	status: z.number().check(z.int32()),
	isSipd: z.number().check(z.int32()),
	sipdJadwalPenatausahaanId: z.number().check(z.int32()).optional(),
	sipdJadwalPenatausahaan: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)).optional()
});
