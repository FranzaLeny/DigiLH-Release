import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { pangkatGolongan } from '../pangkat-golongan/pangkat-golongan.schema';
import {
	presensiAbsen,
	presensiHariLibur,
	presensiJadwalHarian,
	presensiLog,
	presensiPegawai,
	presensiPengaturan
} from './presensi.schema';

export const presensiPengaturanRelations = relations(presensiPengaturan, ({ one, many }) => ({
	skpd: one(skpd, {
		fields: [presensiPengaturan.skpdId],
		references: [skpd.id],
		relationName: 'presensi_pengaturan_skpd'
	}),
	createdByUser: one(user, {
		fields: [presensiPengaturan.createdBy],
		references: [user.id],
		relationName: 'presensi_pengaturan_created_by'
	}),
	updatedByUser: one(user, {
		fields: [presensiPengaturan.updatedBy],
		references: [user.id],
		relationName: 'presensi_pengaturan_updated_by'
	}),
	presensiPegawai: many(presensiPegawai),
	jadwalHarian: many(presensiJadwalHarian)
}));

export const presensiLogRelations = relations(presensiLog, ({ one }) => ({
	pegawai: one(pegawai, {
		fields: [presensiLog.pegawaiId],
		references: [pegawai.id],
		relationName: 'presensi_log_pegawai'
	}),
	verifikatorUser: one(user, {
		fields: [presensiLog.verifikatorId],
		references: [user.id],
		relationName: 'presensi_log_verifikator'
	}),
	pengaturan: one(presensiPengaturan, {
		fields: [presensiLog.pengaturanId],
		references: [presensiPengaturan.id],
		relationName: 'presensi_log_pengaturan'
	})
}));

export const presensiPegawaiRelations = relations(presensiPegawai, ({ one }) => ({
	pengaturan: one(presensiPengaturan, {
		fields: [presensiPegawai.pengaturanId],
		references: [presensiPengaturan.id],
		relationName: 'presensi_pegawai_pengaturan'
	}),
	pegawai: one(pegawai, {
		fields: [presensiPegawai.pegawaiId],
		references: [pegawai.id],
		relationName: 'presensi_pegawai_pegawai'
	}),
	pangkatGolongan: one(pangkatGolongan, {
		fields: [presensiPegawai.kodePangkatGolongan],
		references: [pangkatGolongan.kode],
		relationName: 'presensi_pegawai_pangkat_golongan'
	})
}));

export const presensiHariLiburRelations = relations(presensiHariLibur, ({ one }) => ({
	createdByUser: one(user, {
		fields: [presensiHariLibur.createdBy],
		references: [user.id],
		relationName: 'presensi_hari_libur_created_by'
	}),
	updatedByUser: one(user, {
		fields: [presensiHariLibur.updatedBy],
		references: [user.id],
		relationName: 'presensi_hari_libur_updated_by'
	})
}));

export const presensiAbsenRelations = relations(presensiAbsen, ({ one }) => ({
	pegawai: one(pegawai, {
		fields: [presensiAbsen.pegawaiId],
		references: [pegawai.id],
		relationName: 'presensi_absen_pegawai'
	}),
	createdByUser: one(user, {
		fields: [presensiAbsen.createdBy],
		references: [user.id],
		relationName: 'presensi_absen_created_by'
	}),
	updatedByUser: one(user, {
		fields: [presensiAbsen.updatedBy],
		references: [user.id],
		relationName: 'presensi_absen_updated_by'
	})
}));

export const presensiJadwalHarianRelations = relations(presensiJadwalHarian, ({ one }) => ({
	pengaturan: one(presensiPengaturan, {
		fields: [presensiJadwalHarian.pengaturanId],
		references: [presensiPengaturan.id],
		relationName: 'presensi_jadwal_harian_pengaturan'
	})
}));
