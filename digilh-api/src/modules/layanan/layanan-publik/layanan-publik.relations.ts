import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { layananPublik } from './layanan-publik.schema';

export const layananPublikRelations = relations(layananPublik, ({ one }) => ({
	createdByUser: one(user, { fields: [layananPublik.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [layananPublik.updatedBy], references: [user.id] })
}));
