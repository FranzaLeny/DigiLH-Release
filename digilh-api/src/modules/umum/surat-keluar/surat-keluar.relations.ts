import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { suratKeluar } from './surat-keluar.schema';

export const suratKeluarRelations = relations(suratKeluar, ({ one }) => ({
	skpd: one(skpd, {
		fields: [suratKeluar.skpdId],
		references: [skpd.id],
		relationName: 'surat_keluar_skpd'
	}),
	penomoran: one(penomoran, {
		fields: [suratKeluar.penomoranId],
		references: [penomoran.id],
		relationName: 'surat_keluar_penomoran'
	}),
	klasifikasi: one(suratKlasifikasi, {
		fields: [suratKeluar.klasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'surat_keluar_klasifikasi'
	}),
	createdByUser: one(user, {
		fields: [suratKeluar.createdBy],
		references: [user.id],
		relationName: 'surat_keluar_created_by'
	}),
	updatedByUser: one(user, {
		fields: [suratKeluar.updatedBy],
		references: [user.id],
		relationName: 'surat_keluar_updated_by'
	})
}));
