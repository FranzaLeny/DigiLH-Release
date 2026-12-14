import type { spj } from './spj.schema';

export type SpjRow = typeof spj.$inferSelect;
export type SpjColumnKey = keyof SpjRow;
export type SpjInsert = typeof spj.$inferInsert;
