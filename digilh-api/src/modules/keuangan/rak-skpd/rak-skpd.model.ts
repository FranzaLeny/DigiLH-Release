import type { rakSkpd } from './rak-skpd.schema';

export type RakSkpdRow = typeof rakSkpd.$inferSelect;
export type RakSkpdColumnKey = keyof RakSkpdRow;
export type RakSkpdInsert = typeof rakSkpd.$inferInsert;
