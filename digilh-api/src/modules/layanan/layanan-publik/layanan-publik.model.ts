import type { layananPublik } from './layanan-publik.schema';

export type LayananPublikRow = typeof layananPublik.$inferSelect;
export type LayananPublikInsert = typeof layananPublik.$inferInsert;

export type LayananPublikCreateInput = Omit<
	LayananPublikInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'
>;

export type LayananPublikUpdateInput = Partial<LayananPublikCreateInput>;

export type LayananPublikUpdateData = LayananPublikUpdateInput & { updatedBy?: string | null };

export interface LayananPublikQueryFilter {
	page?: number;
	limit?: number;
	search?: string;
	sort?: string | string[];
	status?: number;
}
