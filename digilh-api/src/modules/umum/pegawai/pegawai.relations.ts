import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import {
	perjalananDinas,
	perjalananDinasPelaksana
} from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

export const pegawaiRelations = relations(pegawai, ({ many, one }) => ({
	skpd: one(skpd, { fields: [pegawai.skpdId], references: [skpd.id], relationName: 'pegawai_skpd' }),
	pangkatGolongan: one(pangkatGolongan, {
		fields: [pegawai.kodePangkatGolongan],
		references: [pangkatGolongan.kode],
		relationName: 'pegawai_pangkat_golongan'
	}),
	perjalananDinasTtd: many(perjalananDinas, { relationName: 'perjalanan_dinas_pegawai_ttd' }),
	perjalananDinasTtdSpd: many(perjalananDinas, { relationName: 'perjalanan_dinas_spd_pegawai_ttd' }),
	perjalananDinasPelaksana: many(perjalananDinasPelaksana),
	createdByUser: one(user, {
		fields: [pegawai.createdBy],
		references: [user.id],
		relationName: 'pegawai_created_by'
	}),
	updatedByUser: one(user, {
		fields: [pegawai.updatedBy],
		references: [user.id],
		relationName: 'pegawai_updated_by'
	})
}));
