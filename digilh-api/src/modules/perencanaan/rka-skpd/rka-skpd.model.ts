import type { rkaSkpd, rkaSkpdKepala } from './rka-skpd.schema';

export type RkaSkpd = typeof rkaSkpd.$inferSelect;
export type RkaSkpdInsert = typeof rkaSkpd.$inferInsert;

export type RkaSkpdKepala = typeof rkaSkpdKepala.$inferSelect;
export type RkaSkpdKepalaInsert = typeof rkaSkpdKepala.$inferInsert;
