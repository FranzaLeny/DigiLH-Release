import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { rak } from '../rak/rak.schema';
import { spj } from './spj.schema';

export const spjRelations = relations(spj, ({ one, many }) => ({
	rak: many(rak, { relationName: 'rak_spj' }),
	createdByUser: one(user, {
		fields: [spj.createdBy],
		references: [user.id],
		relationName: 'spj_created_by'
	}),
	updatedByUser: one(user, {
		fields: [spj.updatedBy],
		references: [user.id],
		relationName: 'spj_updated_by'
	})
}));
