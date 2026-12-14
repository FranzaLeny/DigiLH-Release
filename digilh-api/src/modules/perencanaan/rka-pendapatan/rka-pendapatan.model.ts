import type { rkaPendapatan } from './rka-pendapatan.schema';

export type RkaPendapatan = typeof rkaPendapatan.$inferSelect;
export type RkaPendapatanInsert = typeof rkaPendapatan.$inferInsert;
