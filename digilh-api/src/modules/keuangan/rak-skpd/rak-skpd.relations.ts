import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { rakSkpd } from './rak-skpd.schema';

export const rakSkpdRelations = relations(rakSkpd, ({ one }) => ({
	jadwalAnggaran: one(rkaJadwal, {
		fields: [rakSkpd.jadwalId],
		references: [rkaJadwal.id],
		relationName: 'rak_skpd_jadwal'
	}),
	createdByUser: one(user, {
		fields: [rakSkpd.createdBy],
		references: [user.id],
		relationName: 'rak_skpd_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rakSkpd.updatedBy],
		references: [user.id],
		relationName: 'rak_skpd_updated_by'
	})
}));
