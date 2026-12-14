import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';

export const pangkatGolonganRelations = relations(pangkatGolongan, ({ one, many }) => ({
	pegawai: many(pegawai, { relationName: 'pegawai_pangkat_golongan' }),
	createdByUser: one(user, {
		fields: [pangkatGolongan.createdBy],
		references: [user.id],
		relationName: 'pangkat_golongan_created_by'
	}),
	updatedByUser: one(user, {
		fields: [pangkatGolongan.updatedBy],
		references: [user.id],
		relationName: 'pangkat_golongan_updated_by'
	})
}));
