import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { tapd } from '@modules/perencanaan/tapd/tapd.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { rkaSkpd, rkaSkpdKepala } from './rka-skpd.schema';

export const rkaSkpdRelations = relations(rkaSkpd, ({ one, many }) => ({
	skpd: one(skpd, { fields: [rkaSkpd.skpdId], references: [skpd.id] }),
	jadwal: one(rkaJadwal, { fields: [rkaSkpd.jadwalId], references: [rkaJadwal.id] }),
	tapd: one(tapd, { fields: [rkaSkpd.tapdId], references: [tapd.id] }),
	daerah: one(daerah, { fields: [rkaSkpd.daerahId], references: [daerah.id] }),
	kepalaSkpd: one(rkaSkpdKepala, {
		relationName: 'rkaSkpdToKepalaSkpd',
		fields: [rkaSkpd.id, rkaSkpd.skpdId],
		references: [rkaSkpdKepala.rkaSkpdId, rkaSkpdKepala.skpdId]
	}),
	kepalaSubSkpd: many(rkaSkpdKepala, { relationName: 'rkaSkpdToKepalaSubSkpd' })
}));

export const rkaSkpdKepalaRelations = relations(rkaSkpdKepala, ({ one }) => ({
	rkaSkpd: one(rkaSkpd, {
		relationName: 'rkaSkpdToKepalaSkpd',
		fields: [rkaSkpdKepala.rkaSkpdId, rkaSkpdKepala.skpdId],
		references: [rkaSkpd.id, rkaSkpd.skpdId]
	}),
	rkaSkpdParent: one(rkaSkpd, {
		relationName: 'rkaSkpdToKepalaSubSkpd',
		fields: [rkaSkpdKepala.rkaSkpdId],
		references: [rkaSkpd.id]
	}),
	skpd: one(skpd, { fields: [rkaSkpdKepala.skpdId], references: [skpd.id] }),
	subSkpd: one(skpd, { fields: [rkaSkpdKepala.subSkpdId], references: [skpd.id] })
}));
