import type { pangkatGolongan } from './pangkat-golongan.schema';

export type PangkatGolonganRow = typeof pangkatGolongan.$inferSelect;
export type PangkatGolonganColumnKey = keyof PangkatGolonganRow;
export type PangkatGolonganInsert = typeof pangkatGolongan.$inferInsert;
export type PangkatGolonganInput = Omit<
	PangkatGolonganInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'status'
>;

export type PangkatGolonganUpdateInput = Partial<
	Pick<PangkatGolonganInsert, 'pangkat' | 'golongan' | 'ruang' | 'keterangan' | 'status'>
>;
