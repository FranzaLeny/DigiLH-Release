import type { satuan } from './satuan.schema';

export type SatuanRow = typeof satuan.$inferSelect;
export type SatuanColumnKey = keyof SatuanRow;
export type SatuanInsert = typeof satuan.$inferInsert;
