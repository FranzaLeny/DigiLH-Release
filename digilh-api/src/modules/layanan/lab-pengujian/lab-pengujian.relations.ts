import { relations } from 'drizzle-orm';

import {
	labBakuMutu,
	labMetodeParameter,
	labParameter
} from '@modules/layanan/lab-parameter/lab-parameter.schema';
import { labPermohonan } from '@modules/layanan/lab-permohonan/lab-permohonan.schema';
import { labTitikPantau } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';

import { labPengujian, labPengujianDetail } from './lab-pengujian.schema';

export const labPengujianRelations = relations(labPengujian, ({ many, one }) => ({
	detail: many(labPengujianDetail),
	klasifikasi: one(suratKlasifikasi, {
		fields: [labPengujian.klasifikasiId],
		references: [suratKlasifikasi.id],
		relationName: 'lab_pengujian_klasifikasi'
	}),
	penomoran: one(penomoran, { fields: [labPengujian.penomoranId], references: [penomoran.id] }),
	permohonan: one(labPermohonan, {
		fields: [labPengujian.permohonanId],
		references: [labPermohonan.id]
	}),
	titikPantau: one(labTitikPantau, {
		fields: [labPengujian.titikPantauId],
		references: [labTitikPantau.id]
	}),
	kopSurat: one(kopSurat, { fields: [labPengujian.kopSuratId], references: [kopSurat.id] }),
	penandatangan1: one(pegawai, {
		fields: [labPengujian.penandatangan1Id],
		references: [pegawai.id],
		relationName: 'labPenandatangan1Pegawai'
	}),
	penandatangan2: one(pegawai, {
		fields: [labPengujian.penandatangan2Id],
		references: [pegawai.id],
		relationName: 'labPenandatangan2Pegawai'
	}),
	creator: one(user, {
		fields: [labPengujian.createdBy],
		references: [user.id],
		relationName: 'labPengujianCreator'
	}),
	updater: one(user, {
		fields: [labPengujian.updatedBy],
		references: [user.id],
		relationName: 'labPengujianUpdater'
	})
}));

export const labPengujianDetailRelations = relations(labPengujianDetail, ({ one }) => ({
	pengujian: one(labPengujian, {
		fields: [labPengujianDetail.pengujianId],
		references: [labPengujian.id]
	}),
	parameter: one(labParameter, {
		fields: [labPengujianDetail.parameterId],
		references: [labParameter.id]
	}),
	metode: one(labMetodeParameter, {
		fields: [labPengujianDetail.metodeId],
		references: [labMetodeParameter.id]
	}),
	bakuMutu: one(labBakuMutu, {
		fields: [labPengujianDetail.bakuMutuId],
		references: [labBakuMutu.id]
	}),
	petugasPenguji: one(pegawai, {
		fields: [labPengujianDetail.petugasPengujiId],
		references: [pegawai.id],
		relationName: 'labPengujiPegawai'
	}),
	creator: one(user, {
		fields: [labPengujianDetail.createdBy],
		references: [user.id],
		relationName: 'labPengujianDetailCreator'
	}),
	updater: one(user, {
		fields: [labPengujianDetail.updatedBy],
		references: [user.id],
		relationName: 'labPengujianDetailUpdater'
	})
}));
