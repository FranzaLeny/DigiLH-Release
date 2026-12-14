import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';

import { rkaSubGiatRinci } from '../rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag
} from './rka-sub-kegiatan.schema';

export const rkaSubGiatRelations = relations(rkaSubGiat, ({ one, many }) => ({
	rkaGiat: one(rkaGiat, {
		fields: [rkaSubGiat.rkaGiatId],
		references: [rkaGiat.id],
		relationName: 'rka_sub_giat_giat'
	}),
	rkaJadwal: one(rkaJadwal, {
		fields: [rkaSubGiat.jadwalId],
		references: [rkaJadwal.id],
		relationName: 'rka_sub_giat_jadwal'
	}),
	rkaJadwalMurni: one(rkaJadwal, {
		fields: [rkaSubGiat.jadwalMurniId],
		references: [rkaJadwal.id],
		relationName: 'rka_sub_giat_jadwal_murni'
	}),
	createdByUser: one(user, {
		fields: [rkaSubGiat.createdBy],
		references: [user.id],
		relationName: 'rka_sub_giat_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaSubGiat.updatedBy],
		references: [user.id],
		relationName: 'rka_sub_giat_updated_by'
	}),
	rkaGiatMurni: one(rkaGiat, {
		fields: [rkaSubGiat.rkaGiatMurniId],
		references: [rkaGiat.id],
		relationName: 'rka_sub_giat_giat_murni'
	}),
	rkaSubGiatMurni: one(rkaSubGiat, {
		fields: [rkaSubGiat.rkaSubGiatMurniId],
		references: [rkaSubGiat.id],
		relationName: 'rka_sub_giat_murni'
	}),
	daerah: one(daerah, {
		fields: [rkaSubGiat.daerahId],
		references: [daerah.id],
		relationName: 'rka_sub_giat_daerah'
	}),

	rkaSubGiatDana: many(rkaSubGiatDana),
	rkaSubGiatLabel: many(rkaSubGiatLabel),
	rkaSubGiatLokasi: many(rkaSubGiatLokasi),
	rkaSubGiatOutput: many(rkaSubGiatOutput),
	rkaSubGiatTag: many(rkaSubGiatTag),
	rkaSubGiatRinci: many(rkaSubGiatRinci)
}));

export const rkaSubGiatDanaRelations = relations(rkaSubGiatDana, ({ one }) => ({
	rkaSubGiat: one(rkaSubGiat, { fields: [rkaSubGiatDana.rkaSubGiatId], references: [rkaSubGiat.id] })
}));

export const rkaSubGiatLabelRelations = relations(rkaSubGiatLabel, ({ one }) => ({
	rkaSubGiat: one(rkaSubGiat, {
		fields: [rkaSubGiatLabel.rkaSubGiatId],
		references: [rkaSubGiat.id]
	})
}));

export const rkaSubGiatLokasiRelations = relations(rkaSubGiatLokasi, ({ one }) => ({
	rkaSubGiat: one(rkaSubGiat, {
		fields: [rkaSubGiatLokasi.rkaSubGiatId],
		references: [rkaSubGiat.id]
	}),
	kabKota: one(daerah, {
		fields: [rkaSubGiatLokasi.kabKotaId],
		references: [daerah.id],
		relationName: 'rka_sub_giat_lokasi_kab_kota'
	}),
	kecamatan: one(daerah, {
		fields: [rkaSubGiatLokasi.camatId],
		references: [daerah.id],
		relationName: 'rka_sub_giat_lokasi_camat'
	}),
	desaKel: one(daerah, {
		fields: [rkaSubGiatLokasi.lurahId],
		references: [daerah.id],
		relationName: 'rka_sub_giat_lokasi_lurah'
	})
}));

export const rkaSubGiatOutputRelations = relations(rkaSubGiatOutput, ({ one }) => ({
	rkaSubGiat: one(rkaSubGiat, {
		fields: [rkaSubGiatOutput.rkaSubGiatId],
		references: [rkaSubGiat.id]
	})
}));

export const rkaSubGiatTagRelations = relations(rkaSubGiatTag, ({ one }) => ({
	rkaSubGiat: one(rkaSubGiat, { fields: [rkaSubGiatTag.rkaSubGiatId], references: [rkaSubGiat.id] }),
	createdBy: one(user, { fields: [rkaSubGiatTag.createdBy], references: [user.id] }),
	updatedBy: one(user, { fields: [rkaSubGiatTag.updatedBy], references: [user.id] })
}));
