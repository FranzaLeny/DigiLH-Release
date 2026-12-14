import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { mapSumberDanaTahun, sumberDana } from './sumber-dana.schema';

export const sumberDanaRelations = relations(sumberDana, ({ one, many }) => ({
	createdBy: one(user, {
		fields: [sumberDana.createdBy],
		references: [user.id],
		relationName: 'sumber_dana_created_by'
	}),
	updatedBy: one(user, {
		fields: [sumberDana.updatedBy],
		references: [user.id],
		relationName: 'sumber_dana_updated_by'
	}),
	tahun: many(mapSumberDanaTahun, { relationName: 'map_sumber_dana_tahun_sumber_dana' })
}));

export const mapSumberDanaTahunRelations = relations(mapSumberDanaTahun, ({ one }) => ({
	sumberDana: one(sumberDana, {
		fields: [mapSumberDanaTahun.sumberDanaId],
		references: [sumberDana.id],
		relationName: 'map_sumber_dana_tahun_sumber_dana'
	})
}));
