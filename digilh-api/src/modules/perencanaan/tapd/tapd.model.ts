import type { tapd, tapdAnggota } from './tapd.schema';

export type Tapd = typeof tapd.$inferSelect;
export type TapdInsert = typeof tapd.$inferInsert;
export type TapdAnggota = typeof tapdAnggota.$inferSelect;
export type TapdAnggotaInsert = typeof tapdAnggota.$inferInsert;
