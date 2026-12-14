import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

import { skpd } from './skpd.schema';

export const skpdRelations = relations(skpd, ({ one, many }) => ({
	createdByUser: one(user, {
		fields: [skpd.createdBy],
		references: [user.id],
		relationName: 'skpd_created_by'
	}),
	updatedByUser: one(user, {
		fields: [skpd.updatedBy],
		references: [user.id],
		relationName: 'skpd_updated_by'
	}),
	skpd: one(skpd, {
		fields: [skpd.skpdId],
		references: [skpd.id],
		relationName: 'sub_skpd_relation'
	}),
	subSkpd: many(skpd, { relationName: 'sub_skpd_relation' }),
	pegawai: many(pegawai, { relationName: 'pegawai_skpd' }),
	suratKeluar: many(suratKeluar, { relationName: 'surat_keluar_skpd' }),
	penomoran: many(penomoran, { relationName: 'penomoran_skpd' })
}));
