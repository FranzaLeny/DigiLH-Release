import type { rak } from './rak.schema';

export type RakRow = typeof rak.$inferSelect;
export type RakColumnKey = keyof RakRow;
export type RakInsert = typeof rak.$inferInsert;

export interface LaporanRakQuery {
	jadwalId?: string;
	skpdId?: string;
	rkaSubGiatId?: string;
}
