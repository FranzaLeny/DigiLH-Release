import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { notaDinasPd } from '@modules/umum/nota-dinas-pd/nota-dinas-pd.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import {
	perjalananDinas,
	perjalananDinasDasar,
	perjalananDinasLaporan,
	perjalananDinasPelaksana,
	perjalananDinasTujuan
} from './perjalanan-dinas.schema';
export const perjalananDinasRelations = relations(perjalananDinas, ({ one, many }) => ({
	laporan: one(perjalananDinasLaporan, {
		fields: [perjalananDinas.id],
		references: [perjalananDinasLaporan.perjalananDinasId],
		relationName: 'perjalanan_dinas_laporan'
	}),
	notaDinasPd: one(notaDinasPd, {
		fields: [perjalananDinas.notaDinasPdId],
		references: [notaDinasPd.id],
		relationName: 'perjalanan_dinas_nota_dinas_pd'
	}),
	pelaksana: many(perjalananDinasPelaksana),
	dasar: many(perjalananDinasDasar),
	tujuan: many(perjalananDinasTujuan),
	pegawaiTtd: one(pegawai, {
		fields: [perjalananDinas.pegawaiTtdId],
		references: [pegawai.id],
		relationName: 'perjalanan_dinas_pegawai_ttd'
	}),
	spdPegawaiTtd: one(pegawai, {
		fields: [perjalananDinas.spdPegawaiTtdId],
		references: [pegawai.id],
		relationName: 'perjalanan_dinas_spd_pegawai_ttd'
	}),
	klasifikasi: one(suratKlasifikasi, {
		fields: [perjalananDinas.klasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'perjalanan_dinas_klasifikasi'
	}),
	penomoran: one(penomoran, {
		fields: [perjalananDinas.penomoranId],
		references: [penomoran.id],
		relationName: 'perjalanan_dinas_penomoran'
	}),
	spdKopSurat: one(kopSurat, {
		fields: [perjalananDinas.spdKopSuratId],
		references: [kopSurat.id],
		relationName: 'perjalanan_dinas_spd_kop_surat'
	}),
	spdKlasifikasi: one(suratKlasifikasi, {
		fields: [perjalananDinas.spdKlasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'perjalanan_dinas_spd_klasifikasi'
	}),
	spdPenomoran: one(penomoran, {
		fields: [perjalananDinas.spdPenomoranId],
		references: [penomoran.id],
		relationName: 'perjalanan_dinas_spd_penomoran'
	}),
	createdByUser: one(user, {
		fields: [perjalananDinas.createdBy],
		references: [user.id],
		relationName: 'perjalanan_dinas_created_by'
	}),
	updatedByUser: one(user, {
		fields: [perjalananDinas.updatedBy],
		references: [user.id],
		relationName: 'perjalanan_dinas_updated_by'
	}),
	kopSurat: one(kopSurat, {
		fields: [perjalananDinas.kopSuratId],
		references: [kopSurat.id],
		relationName: 'perjalanan_dinas_kop_surat'
	}),
	skpd: one(skpd, {
		fields: [perjalananDinas.skpdId],
		references: [skpd.id],
		relationName: 'perjalanan_dinas_skpd'
	})
}));
export const perjalananDinasPelaksanaRelations = relations(perjalananDinasPelaksana, ({ one }) => ({
	perjalananDinas: one(perjalananDinas, {
		fields: [perjalananDinasPelaksana.perjalananDinasId],
		references: [perjalananDinas.id]
	}),
	pegawai: one(pegawai, { fields: [perjalananDinasPelaksana.pegawaiId], references: [pegawai.id] }),
	pangkatGolongan: one(pangkatGolongan, {
		fields: [perjalananDinasPelaksana.pangkatGol],
		references: [pangkatGolongan.kode]
	})
}));
export const perjalananDinasDasarRelations = relations(perjalananDinasDasar, ({ one }) => ({
	perjalananDinas: one(perjalananDinas, {
		fields: [perjalananDinasDasar.perjalananDinasId],
		references: [perjalananDinas.id]
	})
}));
export const perjalananDinasTujuanRelations = relations(perjalananDinasTujuan, ({ one }) => ({
	perjalananDinas: one(perjalananDinas, {
		fields: [perjalananDinasTujuan.perjalananDinasId],
		references: [perjalananDinas.id]
	})
}));

export const perjalananDinasLaporanRelations = relations(perjalananDinasLaporan, ({ one }) => ({
	perjalananDinas: one(perjalananDinas, {
		fields: [perjalananDinasLaporan.perjalananDinasId],
		references: [perjalananDinas.id],
		relationName: 'perjalanan_dinas_laporan'
	})
}));
