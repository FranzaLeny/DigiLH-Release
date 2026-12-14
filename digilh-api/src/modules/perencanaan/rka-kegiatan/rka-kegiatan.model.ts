import type { rkaGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput } from './rka-kegiatan.schema';

export type RkaGiatRow = typeof rkaGiat.$inferSelect;
export type RkaGiatColumnKey = keyof RkaGiatRow;
export type RkaGiatInsert = typeof rkaGiat.$inferInsert;
export type RkaGiatUpdateInput = Partial<
	Pick<RkaGiatInsert, 'sipdBlId' | 'giatId' | 'kodeBl' | 'sasaran' | 'jadwalId'>
>;

export type RkaGiatCapaianRow = typeof rkaGiatCapaian.$inferSelect;
export type RkaGiatCapaianInsert = typeof rkaGiatCapaian.$inferInsert;

export type RkaGiatHasilRow = typeof rkaGiatHasil.$inferSelect;
export type RkaGiatHasilInsert = typeof rkaGiatHasil.$inferInsert;

export type RkaGiatOutputRow = typeof rkaGiatOutput.$inferSelect;
export type RkaGiatOutputInsert = typeof rkaGiatOutput.$inferInsert;
