import type { kinerja } from './kinerja.schema';

export type KinerjaRow = typeof kinerja.$inferSelect;
export type NewKinerja = typeof kinerja.$inferInsert;

export interface KinerjaCreateInput {
	kode: string;
	judul: string;
	deskripsi: string;
	nilai: string;
	nilaiNumerik?: string | null;
	satuan: string;
	statusLabel: string;
	statusColor?: string;
	targetNilai?: string | null;
	periode: string;
	sumberData?: string;
	urutan?: number;
	status?: number;
}

export type KinerjaUpdateInput = Partial<KinerjaCreateInput>;

export interface KinerjaQueryFilter {
	status?: number;
	search?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
}
