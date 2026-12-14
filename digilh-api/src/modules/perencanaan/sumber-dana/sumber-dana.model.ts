import type { sumberDana } from './sumber-dana.schema';

export type SumberDanaRow = typeof sumberDana.$inferSelect;
export type SumberDanaColumnKey = keyof SumberDanaRow;
export type SumberDanaInsert = typeof sumberDana.$inferInsert;

export type SumberDanaInput = Omit<
	SumberDanaInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
> & { tahun?: number[] | null };

export type SumberDanaUpdateInput = Partial<
	Pick<
		SumberDanaInsert,
		| 'kodeDana'
		| 'namaDana'
		| 'level'
		| 'status'
		| 'setInput'
		| 'setKabKota'
		| 'setProv'
		| 'sipdId'
		| 'sipdDaerahId'
		| 'sipdJnsDanaId'
		| 'sipdTypeDanaId'
	>
> & { tahun?: number[] | null };
