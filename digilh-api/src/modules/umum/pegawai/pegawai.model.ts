import type { pegawai } from './pegawai.schema';

export type PegawaiRow = typeof pegawai.$inferSelect;
export type PegawaiColumnKey = keyof PegawaiRow;
export type PegawaiInsert = typeof pegawai.$inferInsert;
export type PegawaiInput = Omit<
	PegawaiInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'status'
>;
export type PegawaiUpdateInput = Partial<PegawaiInput> & { status?: number };
