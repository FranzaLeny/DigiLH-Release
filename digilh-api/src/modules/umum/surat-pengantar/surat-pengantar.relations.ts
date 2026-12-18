import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

import { suratPengantar, suratPengantarItem } from './surat-pengantar.schema';

export const suratPengantarRelations = relations(suratPengantar, ({ one, many }) => ({
	suratKeluar: one(suratKeluar, {
		fields: [suratPengantar.suratKeluarId],
		references: [suratKeluar.id],
		relationName: 'surat_keluar_surat_pengantar'
	}),
	skpd: one(skpd, {
		fields: [suratPengantar.skpdId],
		references: [skpd.id],
		relationName: 'surat_pengantar_skpd'
	}),
	penomoran: one(penomoran, {
		fields: [suratPengantar.penomoranId],
		references: [penomoran.id],
		relationName: 'surat_pengantar_penomoran'
	}),
	klasifikasi: one(suratKlasifikasi, {
		fields: [suratPengantar.klasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'surat_pengantar_klasifikasi'
	}),
	createdByUser: one(user, {
		fields: [suratPengantar.createdBy],
		references: [user.id],
		relationName: 'surat_pengantar_created_by'
	}),
	updatedByUser: one(user, {
		fields: [suratPengantar.updatedBy],
		references: [user.id],
		relationName: 'surat_pengantar_updated_by'
	}),
	items: many(suratPengantarItem, { relationName: 'surat_pengantar_items' }),
	kopSurat: one(kopSurat, {
		fields: [suratPengantar.kopSuratId],
		references: [kopSurat.id],
		relationName: 'surat_pengantar_kop_surat'
	}),
	pegawaiTtd: one(pegawai, {
		fields: [suratPengantar.pegawaiTtdId],
		references: [pegawai.id],
		relationName: 'surat_pengantar_pegawai_ttd'
	})
}));

export const suratPengantarItemRelations = relations(suratPengantarItem, ({ one }) => ({
	suratPengantar: one(suratPengantar, {
		fields: [suratPengantarItem.suratPengantarId],
		references: [suratPengantar.id],
		relationName: 'surat_pengantar_items'
	})
}));
