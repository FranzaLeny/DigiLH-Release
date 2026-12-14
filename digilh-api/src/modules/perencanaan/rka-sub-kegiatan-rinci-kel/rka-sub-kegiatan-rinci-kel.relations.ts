import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { rkaSubGiatRinciKel } from './rka-sub-kegiatan-rinci-kel.schema';

export const rkaSubGiatRinciKelompokRelations = relations(rkaSubGiatRinciKel, ({ one }) => ({
	createdByUser: one(user, {
		fields: [rkaSubGiatRinciKel.createdBy],
		references: [user.id],
		relationName: 'rka_sub_rinci_sub_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaSubGiatRinciKel.updatedBy],
		references: [user.id],
		relationName: 'rka_sub_rinci_sub_updated_by'
	})
}));
