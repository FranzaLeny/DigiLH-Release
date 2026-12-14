import type {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag
} from './rka-sub-kegiatan.schema';

export type RkaSubGiatRow = typeof rkaSubGiat.$inferSelect;
export type RkaSubGiatColumnKey = keyof RkaSubGiatRow;
export type RkaSubGiatInsert = typeof rkaSubGiat.$inferInsert;

export type RkaSubGiatDanaRow = typeof rkaSubGiatDana.$inferSelect;
export type RkaSubGiatDanaInsert = typeof rkaSubGiatDana.$inferInsert;

export type RkaSubGiatLabelRow = typeof rkaSubGiatLabel.$inferSelect;
export type RkaSubGiatLabelInsert = typeof rkaSubGiatLabel.$inferInsert;

export type RkaSubGiatLokasiRow = typeof rkaSubGiatLokasi.$inferSelect;
export type RkaSubGiatLokasiInsert = typeof rkaSubGiatLokasi.$inferInsert;

export type RkaSubGiatOutputRow = typeof rkaSubGiatOutput.$inferSelect;
export type RkaSubGiatOutputInsert = typeof rkaSubGiatOutput.$inferInsert;

export type RkaSubGiatTagRow = typeof rkaSubGiatTag.$inferSelect;
export type RkaSubGiatTagInsert = typeof rkaSubGiatTag.$inferInsert;
