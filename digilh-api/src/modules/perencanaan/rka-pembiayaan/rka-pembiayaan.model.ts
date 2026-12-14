import type { rkaPembiayaan } from './rka-pembiayaan.schema';

export type RkaPembiayaan = typeof rkaPembiayaan.$inferSelect;
export type RkaPembiayaanInsert = typeof rkaPembiayaan.$inferInsert;
