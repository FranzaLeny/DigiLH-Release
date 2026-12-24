import { relations } from 'drizzle-orm';

import { akun } from '@modules/perencanaan/akun/akun.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

import { notaDinasPd, notaDinasPdPelaksana } from './nota-dinas-pd.schema';

export const notaDinasPdRelations = relations(notaDinasPd, ({ one, many }) => ({
	suratKeluar: one(suratKeluar, {
		fields: [notaDinasPd.suratKeluarId],
		references: [suratKeluar.id],
		relationName: 'surat_keluar_nota_dinas_pd'
	}),
	perjalananDinas: one(perjalananDinas, {
		fields: [notaDinasPd.perjalananDinasId],
		references: [perjalananDinas.id],
		relationName: 'nota_dinas_pd_perjalanan_dinas'
	}),
	skpd: one(skpd, {
		fields: [notaDinasPd.skpdId],
		references: [skpd.id],
		relationName: 'nota_dinas_pd_skpd'
	}),
	penomoran: one(penomoran, {
		fields: [notaDinasPd.penomoranId],
		references: [penomoran.id],
		relationName: 'nota_dinas_pd_penomoran'
	}),
	klasifikasi: one(suratKlasifikasi, {
		fields: [notaDinasPd.klasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'nota_dinas_pd_klasifikasi'
	}),
	kopSurat: one(kopSurat, {
		fields: [notaDinasPd.kopSuratId],
		references: [kopSurat.id],
		relationName: 'nota_dinas_pd_kop_surat'
	}),
	akun: one(akun, {
		fields: [notaDinasPd.akunId],
		references: [akun.id],
		relationName: 'nota_dinas_pd_akun'
	}),
	pegawaiTtd: one(pegawai, {
		fields: [notaDinasPd.pegawaiTtdId],
		references: [pegawai.id],
		relationName: 'nota_dinas_pd_pegawai_ttd'
	}),
	createdByUser: one(user, {
		fields: [notaDinasPd.createdBy],
		references: [user.id],
		relationName: 'nota_dinas_pd_created_by'
	}),
	updatedByUser: one(user, {
		fields: [notaDinasPd.updatedBy],
		references: [user.id],
		relationName: 'nota_dinas_pd_updated_by'
	}),
	pelaksana: many(notaDinasPdPelaksana, { relationName: 'nota_dinas_pd_pelaksana' })
}));

export const notaDinasPdPelaksanaRelations = relations(notaDinasPdPelaksana, ({ one }) => ({
	notaDinasPd: one(notaDinasPd, {
		fields: [notaDinasPdPelaksana.notaDinasPdId],
		references: [notaDinasPd.id],
		relationName: 'nota_dinas_pd_pelaksana'
	}),
	pegawai: one(pegawai, {
		fields: [notaDinasPdPelaksana.pegawaiId],
		references: [pegawai.id],
		relationName: 'nota_dinas_pd_pelaksana_pegawai'
	}),
	pangkatGolongan: one(pangkatGolongan, {
		fields: [notaDinasPdPelaksana.pangkatGol],
		references: [pangkatGolongan.kode],
		relationName: 'nota_dinas_pd_pelaksana_pangkat_gol'
	})
}));
