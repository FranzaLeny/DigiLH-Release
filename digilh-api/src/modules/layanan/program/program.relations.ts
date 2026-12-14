import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { program } from './program.schema';

export const programRelations = relations(program, ({ one }) => ({
	createdByUser: one(user, { fields: [program.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [program.updatedBy], references: [user.id] })
}));
