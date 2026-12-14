import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { tahapan } from './tahapan.schema';

export const tahapanRelations = relations(tahapan, ({ one }) => ({
	createdByUser: one(user, {
		fields: [tahapan.createdBy],
		references: [user.id],
		relationName: 'tahapan_created_by'
	}),
	updatedByUser: one(user, {
		fields: [tahapan.updatedBy],
		references: [user.id],
		relationName: 'tahapan_updated_by'
	})
}));
