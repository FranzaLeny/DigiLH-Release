import type { skpd } from './skpd.schema';

export type SkpdRow = typeof skpd.$inferSelect;
export type SkpdColumnKey = keyof SkpdRow;
export type SkpdInsert = typeof skpd.$inferInsert;
export type SkpdInput = Omit<
	SkpdInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'isDefault' | 'status'
>;

export type SkpdUpdateInput = Partial<
	Pick<
		SkpdInsert,
		| 'kode'
		| 'nama'
		| 'skpdId'
		| 'singkatan'
		| 'isSkpd'
		| 'isSubUnit'
		| 'status'
		| 'isDefault'
		| 'sipdDaerahId'
		| 'sipdKecamatanId'
		| 'sipdSkpdId'
		| 'sipdId'
		| 'sipdBidurIds'
	>
>;
