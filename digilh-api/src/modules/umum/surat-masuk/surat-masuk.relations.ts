import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { suratMasuk } from './surat-masuk.schema';

export const suratMasukRelations = relations(suratMasuk, ({ one }) => ({
	skpd: one(skpd, {
		fields: [suratMasuk.skpdId],
		references: [skpd.id],
		relationName: 'surat_masuk_skpd'
	}),
	penomoran: one(penomoran, {
		fields: [suratMasuk.penomoranId],
		references: [penomoran.id],
		relationName: 'surat_masuk_penomoran'
	}),
	pegawai: one(pegawai, {
		fields: [suratMasuk.pegawaiId],
		references: [pegawai.id],
		relationName: 'surat_masuk_pegawai'
	}),
	createdByUser: one(user, {
		fields: [suratMasuk.createdBy],
		references: [user.id],
		relationName: 'surat_masuk_created_by'
	}),
	updatedByUser: one(user, {
		fields: [suratMasuk.updatedBy],
		references: [user.id],
		relationName: 'surat_masuk_updated_by'
	})
}));
