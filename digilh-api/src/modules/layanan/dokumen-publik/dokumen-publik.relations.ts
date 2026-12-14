import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { dokumenPublik, kategoriDokumen } from './dokumen-publik.schema';

export const kategoriDokumenRelations = relations(kategoriDokumen, ({ many, one }) => ({
	dokumen: many(dokumenPublik),
	creator: one(user, { fields: [kategoriDokumen.createdBy], references: [user.id] }),
	updater: one(user, { fields: [kategoriDokumen.updatedBy], references: [user.id] })
}));

export const dokumenPublikRelations = relations(dokumenPublik, ({ one }) => ({
	kategori: one(kategoriDokumen, {
		fields: [dokumenPublik.kategoriId],
		references: [kategoriDokumen.id]
	}),
	creator: one(user, { fields: [dokumenPublik.createdBy], references: [user.id] }),
	updater: one(user, { fields: [dokumenPublik.updatedBy], references: [user.id] })
}));
