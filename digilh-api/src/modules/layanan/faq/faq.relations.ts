import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { faq } from './faq.schema';

export const faqRelations = relations(faq, ({ one }) => ({
	createdByUser: one(user, { fields: [faq.createdBy], references: [user.id] }),
	updatedByUser: one(user, { fields: [faq.updatedBy], references: [user.id] })
}));
