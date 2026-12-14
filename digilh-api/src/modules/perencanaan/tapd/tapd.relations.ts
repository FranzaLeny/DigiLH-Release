import { relations } from 'drizzle-orm';

import { rkaSkpd } from '../rka-skpd/rka-skpd.schema';
import { tapd, tapdAnggota } from './tapd.schema';

export const tapdRelations = relations(tapd, ({ many }) => ({
	anggota: many(tapdAnggota),
	rkaSkpd: many(rkaSkpd)
}));

export const tapdAnggotaRelations = relations(tapdAnggota, ({ one }) => ({
	tapd: one(tapd, { fields: [tapdAnggota.tapdId], references: [tapd.id] })
}));
