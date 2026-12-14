import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';

export const kopSuratRelations = relations(kopSurat, ({ many, one }) => ({
	perjalananDinas: many(perjalananDinas, { relationName: 'perjalanan_dinas_kop_surat' }),
	perjalananDinasSpd: many(perjalananDinas, { relationName: 'perjalanan_dinas_spd_kop_surat' }),
	createdByUser: one(user, {
		fields: [kopSurat.createdBy],
		references: [user.id],
		relationName: 'kop_surat_created_by'
	}),
	updatedByUser: one(user, {
		fields: [kopSurat.updatedBy],
		references: [user.id],
		relationName: 'kop_surat_updated_by'
	})
}));
