import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { rkaSubGiatRinciKet } from './rka-sub-kegiatan-rinci-ket.schema';

export const rkaSubGiatRinciKetRelations = relations(rkaSubGiatRinciKet, ({ one }) => ({
	createdByUser: one(user, {
		fields: [rkaSubGiatRinciKet.createdBy],
		references: [user.id],
		relationName: 'rka_sub_rinci_ket_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaSubGiatRinciKet.updatedBy],
		references: [user.id],
		relationName: 'rka_sub_rinci_ket_updated_by'
	})
}));
