import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { labTitikPantau } from './lab-titik-pantau.schema';

export const labTitikPantauRelations = relations(labTitikPantau, ({ one }) => ({
	creator: one(user, { fields: [labTitikPantau.createdBy], references: [user.id] }),
	updater: one(user, { fields: [labTitikPantau.updatedBy], references: [user.id] })
}));
