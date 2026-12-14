import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { akun } from '../akun/akun.schema';
import { mapStandarHargaAkun, standarHarga } from './standar-harga.schema';

export const standarHargaRelations = relations(standarHarga, ({ one, many }) => ({
	createdBy: one(user, {
		fields: [standarHarga.createdBy],
		references: [user.id],
		relationName: 'standar_harga_created_by'
	}),
	updatedBy: one(user, {
		fields: [standarHarga.updatedBy],
		references: [user.id],
		relationName: 'standar_harga_updated_by'
	}),
	akun: many(mapStandarHargaAkun, { relationName: 'map_standar_harga_akun_standar_harga' })
}));
export const mapStandarHargaAkunRelations = relations(mapStandarHargaAkun, ({ one }) => ({
	standarHarga: one(standarHarga, {
		fields: [mapStandarHargaAkun.standarHargaId],
		references: [standarHarga.id],
		relationName: 'map_standar_harga_akun_standar_harga'
	}),
	akun: one(akun, {
		fields: [mapStandarHargaAkun.akunId],
		references: [akun.id],
		relationName: 'map_standar_harga_akun_akun'
	})
}));
