import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { rak } from '../rak/rak.schema';
import { dpaRegister } from './dpa-register.schema';

export const dpaRegisterRelations = relations(dpaRegister, ({ one, many }) => ({
	jadwalAnggaran: one(rkaJadwal, {
		fields: [dpaRegister.jadwalId],
		references: [rkaJadwal.id],
		relationName: 'dpa_register_jadwal'
	}),
	rak: many(rak, { relationName: 'rak_register_dpa' }),
	createdByUser: one(user, {
		fields: [dpaRegister.createdBy],
		references: [user.id],
		relationName: 'dpa_register_created_by'
	}),
	updatedByUser: one(user, {
		fields: [dpaRegister.updatedBy],
		references: [user.id],
		relationName: 'dpa_register_updated_by'
	})
}));
