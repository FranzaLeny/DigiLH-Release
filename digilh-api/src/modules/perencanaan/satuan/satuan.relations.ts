import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { satuan } from './satuan.schema';

export const satuanRelations = relations(satuan, ({ one }) => ({
	createdBy: one(user, {
		fields: [satuan.createdBy],
		references: [user.id],
		relationName: 'satuan_created_by'
	}),
	updatedBy: one(user, {
		fields: [satuan.updatedBy],
		references: [user.id],
		relationName: 'satuan_updated_by'
	})
}));
