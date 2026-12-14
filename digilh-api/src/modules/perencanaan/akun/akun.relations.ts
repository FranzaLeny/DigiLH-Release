import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { akun, mapAkunTahun } from './akun.schema';

export const akunRelations = relations(akun, ({ one, many }) => ({
	akun: one(akun, {
		fields: [akun.parentId],
		references: [akun.id],
		relationName: 'akun_parent_child'
	}),
	items: many(akun, { relationName: 'akun_parent_child' }),
	tahun: many(mapAkunTahun),
	createdByUser: one(user, {
		fields: [akun.createdBy],
		references: [user.id],
		relationName: 'akun_created_by'
	}),
	updatedByUser: one(user, {
		fields: [akun.updatedBy],
		references: [user.id],
		relationName: 'akun_updated_by'
	})
}));

export const mapAkunTahunRelations = relations(mapAkunTahun, ({ one }) => ({
	akun: one(akun, { fields: [mapAkunTahun.akunId], references: [akun.id] })
}));
