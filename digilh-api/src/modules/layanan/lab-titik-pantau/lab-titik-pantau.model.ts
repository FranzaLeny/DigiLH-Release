import type { labTitikPantau } from './lab-titik-pantau.schema';

export type LabTitikPantauRow = typeof labTitikPantau.$inferSelect;
export type NewLabTitikPantau = typeof labTitikPantau.$inferInsert;

export type LabTitikPantauInput = Pick<
	NewLabTitikPantau,
	'nama' | 'alamat' | 'latitude' | 'longitude'
>;

export type LabTitikPantauUpdateInput = Partial<
	LabTitikPantauInput & Pick<NewLabTitikPantau, 'status'>
>;

export interface LabTitikPantauQueryFilter {
	search?: string;
	status?: number;
	page?: number;
	limit?: number;
}
