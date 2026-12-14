import type { rkaSubGiatRinci } from './rka-sub-kegiatan-rinci.schema';

export type RkaSubGiatRinciRow = typeof rkaSubGiatRinci.$inferSelect;
export type RkaSubGiatRinciInsert = typeof rkaSubGiatRinci.$inferInsert;
export type RkaSubGiatRinciColumnKey = keyof RkaSubGiatRinciRow;

export type RkaSubGiatRinciCreateInput = Omit<
	RkaSubGiatRinciInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'kodeAkun'
> & { kodeAkun?: string };

export type RkaSubGiatRinciUpdateInput = Partial<RkaSubGiatRinciCreateInput>;
