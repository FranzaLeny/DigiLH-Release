import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { berita, kategoriBerita } from './berita.schema';

export const beritaRelations = relations(berita, ({ one }) => ({
	kategori: one(kategoriBerita, {
		fields: [berita.kategoriId],
		references: [kategoriBerita.id],
		relationName: 'berita_kategori'
	}),
	createdByUser: one(user, {
		fields: [berita.createdBy],
		references: [user.id],
		relationName: 'berita_created_by_user'
	}),
	updatedByUser: one(user, {
		fields: [berita.updatedBy],
		references: [user.id],
		relationName: 'berita_updated_by_user'
	})
}));

export const kategoriBeritaRelations = relations(kategoriBerita, ({ one, many }) => ({
	berita: many(berita, { relationName: 'berita_kategori' }),
	createdByUser: one(user, {
		fields: [kategoriBerita.createdBy],
		references: [user.id],
		relationName: 'kategori_berita_created_by_user'
	}),
	updatedByUser: one(user, {
		fields: [kategoriBerita.updatedBy],
		references: [user.id],
		relationName: 'kategori_berita_updated_by_user'
	})
}));
