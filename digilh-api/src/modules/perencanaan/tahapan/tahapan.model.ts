import type { tahapan } from './tahapan.schema';

export type TahapanRow = typeof tahapan.$inferSelect;
export type TahapanColumnKey = keyof TahapanRow;
export type TahapanInsert = typeof tahapan.$inferInsert;
