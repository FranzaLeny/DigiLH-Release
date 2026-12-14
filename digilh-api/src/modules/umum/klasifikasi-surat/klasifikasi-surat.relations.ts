import { relations } from 'drizzle-orm';

import { labPengujian } from '@modules/layanan/lab-pengujian/lab-pengujian.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

export const suratKlasifikasiRelations = relations(suratKlasifikasi, ({ many, one }) => ({
	parent: one(suratKlasifikasi, {
		fields: [suratKlasifikasi.parentId],
		references: [suratKlasifikasi.id],
		relationName: 'surat_klasifikasi_parent'
	}),
	children: many(suratKlasifikasi, { relationName: 'surat_klasifikasi_parent' }),
	perjalananDinas: many(perjalananDinas, { relationName: 'perjalanan_dinas_klasifikasi' }),
	perjalananDinasSpd: many(perjalananDinas, { relationName: 'perjalanan_dinas_spd_klasifikasi' }),
	suratKeluar: many(suratKeluar, { relationName: 'surat_keluar_klasifikasi' }),
	labPengujian: many(labPengujian, { relationName: 'lab_pengujian_klasifikasi' }),

	createdByUser: one(user, {
		fields: [suratKlasifikasi.createdBy],
		references: [user.id],
		relationName: 'surat_klasifikasi_created_by'
	}),
	updatedByUser: one(user, {
		fields: [suratKlasifikasi.updatedBy],
		references: [user.id],
		relationName: 'surat_klasifikasi_updated_by'
	})
}));
