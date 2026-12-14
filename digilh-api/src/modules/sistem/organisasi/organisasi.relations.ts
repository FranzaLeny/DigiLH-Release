import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { organisasi, subOrganisasi } from './organisasi.schema';

export const organisasiRelations = relations(organisasi, ({ one, many }) => ({
	subOrganisasi: many(subOrganisasi),
	createdByUser: one(user, { fields: [organisasi.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [organisasi.updatedBy], references: [user.id] })
}));

export const subOrganisasiRelations = relations(subOrganisasi, ({ one }) => ({
	organisasi: one(organisasi, { fields: [subOrganisasi.organisasiId], references: [organisasi.id] }),
	createdByUser: one(user, { fields: [subOrganisasi.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [subOrganisasi.updatedBy], references: [user.id] })
}));
