import type { rkaJadwal } from './rka-jadwal.schema';

export type RkaJadwalRow = typeof rkaJadwal.$inferSelect;
export type RkaJadwalColumnKey = keyof RkaJadwalRow;
export type RkaJadwalInsert = typeof rkaJadwal.$inferInsert;
