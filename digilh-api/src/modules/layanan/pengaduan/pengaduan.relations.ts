import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { pengaduan } from './pengaduan.schema';

export const pengaduanRelations = relations(pengaduan, ({ one }) => ({
	createdByUser: one(user, {
		fields: [pengaduan.createdBy],
		references: [user.id],
		relationName: 'pengaduan_created_by_user'
	}),
	updatedByUser: one(user, {
		fields: [pengaduan.updatedBy],
		references: [user.id],
		relationName: 'pengaduan_updated_by_user'
	})
}));
