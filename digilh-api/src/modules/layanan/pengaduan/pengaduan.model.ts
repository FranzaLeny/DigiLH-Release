import type { pengaduan } from './pengaduan.schema';

export type PengaduanRow = typeof pengaduan.$inferSelect;
export type PengaduanColumnKey = keyof PengaduanRow;
export type PengaduanInsert = typeof pengaduan.$inferInsert;
export type PengaduanInput = Omit<
	PengaduanInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'status'
>;
export type PengaduanUpdateInput = Partial<PengaduanInput> & { status?: number };

export interface PengaduanList {
	id: string;
	namaPelapor: string;
	teleponPelapor: string;
	status: number;
	createdAt: Date;
	lokasi: string;
	waktuKejadian: string;
	tanggalKejadian: string;
	dampak: string;
}
