import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';

import { daerah } from './daerah.schema';

export const daerahRelations = relations(daerah, ({ one }) => ({
	createdByUser: one(user, {
		fields: [daerah.createdBy],
		references: [user.id],
		relationName: 'daerah_created_by'
	}),
	updatedByUser: one(user, {
		fields: [daerah.updatedBy],
		references: [user.id],
		relationName: 'daerah_updated_by'
	}),
	provinsi: one(daerah, {
		fields: [daerah.propId],
		references: [daerah.id],
		relationName: 'daerah_prop_relation'
	}),
	kabKota: one(daerah, {
		fields: [daerah.kabKotaId],
		references: [daerah.id],
		relationName: 'daerah_kab_kota_relation'
	}),
	kecamatan: one(daerah, {
		fields: [daerah.camatId],
		references: [daerah.id],
		relationName: 'daerah_camat_relation'
	}),
	desaKel: one(daerah, {
		fields: [daerah.lurahId],
		references: [daerah.id],
		relationName: 'daerah_lurah_relation'
	})
}));
