import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { kinerja } from './kinerja.schema';

export const kinerjaRelations = relations(kinerja, ({ one }) => ({
	createdByUser: one(user, { fields: [kinerja.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [kinerja.updatedBy], references: [user.id] })
}));
