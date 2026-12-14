import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { akun } from '../akun/akun.schema';
import { rkaSubGiat, rkaSubGiatDana } from '../rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinciKel } from '../rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '../rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';
import { standarHarga } from '../standar-harga/standar-harga.schema';
import { rkaSubGiatRinci } from './rka-sub-kegiatan-rinci.schema';

export const rkaSubGiatRinciRelations = relations(rkaSubGiatRinci, ({ one }) => ({
	akun: one(akun, {
		fields: [rkaSubGiatRinci.akunId],
		references: [akun.id],
		relationName: 'rka_sgiat_rinci_akun'
	}),
	standarHarga: one(standarHarga, {
		fields: [rkaSubGiatRinci.standarHargaId],
		references: [standarHarga.id],
		relationName: 'rka_sgiat_rinci_standar_harga'
	}),
	rkaSubGiatDana: one(rkaSubGiatDana, {
		fields: [rkaSubGiatRinci.rkaSubGiatDanaId],
		references: [rkaSubGiatDana.id],
		relationName: 'rka_sgiat_rinci_dana'
	}),
	rkaSubGiat: one(rkaSubGiat, {
		fields: [rkaSubGiatRinci.rkaSubGiatId],
		references: [rkaSubGiat.id],
		relationName: 'rka_sgiat_rinci_sub_giat'
	}),
	keterangan: one(rkaSubGiatRinciKet, {
		fields: [rkaSubGiatRinci.keteranganId],
		references: [rkaSubGiatRinciKet.id],
		relationName: 'rka_sgiat_rinci_ket'
	}),
	kelompok: one(rkaSubGiatRinciKel, {
		fields: [rkaSubGiatRinci.kelompokId],
		references: [rkaSubGiatRinciKel.id],
		relationName: 'rka_sgiat_rinci_kel'
	}),
	createdByUser: one(user, {
		fields: [rkaSubGiatRinci.createdBy],
		references: [user.id],
		relationName: 'rka_sgiat_rinci_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaSubGiatRinci.updatedBy],
		references: [user.id],
		relationName: 'rka_sgiat_rinci_updated_by'
	})
}));
