import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { rkaGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput } from './rka-kegiatan.schema';

export const rkaGiatRelations = relations(rkaGiat, ({ one, many }) => ({
	rkaJadwal: one(rkaJadwal, {
		fields: [rkaGiat.jadwalId],
		references: [rkaJadwal.id],
		relationName: 'rka_giat_jadwal'
	}),
	rkaSubGiat: many(rkaSubGiat, { relationName: 'rka_sub_giat_giat' }),
	rkaGiatCapaian: many(rkaGiatCapaian, { relationName: 'rka_giat_capaian_giat' }),
	rkaGiatHasil: many(rkaGiatHasil, { relationName: 'rka_giat_hasil_giat' }),
	rkaGiatOutput: many(rkaGiatOutput, { relationName: 'rka_giat_output_giat' }),
	createdByUser: one(user, {
		fields: [rkaGiat.createdBy],
		references: [user.id],
		relationName: 'rka_giat_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaGiat.updatedBy],
		references: [user.id],
		relationName: 'rka_giat_updated_by'
	})
}));

export const rkaGiatCapaianRelations = relations(rkaGiatCapaian, ({ one }) => ({
	rkaGiat: one(rkaGiat, {
		fields: [rkaGiatCapaian.rkaGiatId],
		references: [rkaGiat.id],
		relationName: 'rka_giat_capaian_giat'
	}),
	createdByUser: one(user, {
		fields: [rkaGiatCapaian.createdBy],
		references: [user.id],
		relationName: 'rka_giat_capaian_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaGiatCapaian.updatedBy],
		references: [user.id],
		relationName: 'rka_giat_capaian_updated_by'
	})
}));

export const rkaGiatHasilRelations = relations(rkaGiatHasil, ({ one }) => ({
	rkaGiat: one(rkaGiat, {
		fields: [rkaGiatHasil.rkaGiatId],
		references: [rkaGiat.id],
		relationName: 'rka_giat_hasil_giat'
	}),
	createdByUser: one(user, {
		fields: [rkaGiatHasil.createdBy],
		references: [user.id],
		relationName: 'rka_giat_hasil_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaGiatHasil.updatedBy],
		references: [user.id],
		relationName: 'rka_giat_hasil_updated_by'
	})
}));

export const rkaGiatOutputRelations = relations(rkaGiatOutput, ({ one }) => ({
	rkaGiat: one(rkaGiat, {
		fields: [rkaGiatOutput.rkaGiatId],
		references: [rkaGiat.id],
		relationName: 'rka_giat_output_giat'
	}),
	createdByUser: one(user, {
		fields: [rkaGiatOutput.createdBy],
		references: [user.id],
		relationName: 'rka_giat_output_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaGiatOutput.updatedBy],
		references: [user.id],
		relationName: 'rka_giat_output_updated_by'
	})
}));
