import type { daerah } from './daerah.schema';

export type DaerahRow = typeof daerah.$inferSelect;
export type DaerahColumnKey = keyof DaerahRow;
export type DaerahInsert = typeof daerah.$inferInsert;
export type DaerahInput = Omit<
	DaerahInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'status'
>;

export type DaerahUpdateInput = Partial<
	Pick<
		DaerahInsert,
		| 'namaDaerah'
		| 'level'
		| 'propId'
		| 'kabKotaId'
		| 'camatId'
		| 'lurahId'
		| 'sipdIdProp'
		| 'sipdIdKabKota'
		| 'sipdIdCamat'
		| 'sipdIdLurah'
		| 'isDesa'
		| 'status'
	>
>;
