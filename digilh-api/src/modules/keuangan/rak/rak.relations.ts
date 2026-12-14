import { relations } from 'drizzle-orm';

import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { dpaRegister } from '../dpa-register/dpa-register.schema';
import { spj } from '../spj/spj.schema';
import { rak } from './rak.schema';

export const rakRelations = relations(rak, ({ one }) => ({
	jadwalAnggaran: one(rkaJadwal, {
		fields: [rak.jadwalId],
		references: [rkaJadwal.id],
		relationName: 'rak_jadwal'
	}),
	registerDpa: one(dpaRegister, {
		fields: [rak.skpdId, rak.jadwalId, rak.daerahId],
		references: [dpaRegister.skpdId, dpaRegister.jadwalId, dpaRegister.daerahId],
		relationName: 'rak_register_dpa'
	}),
	spj: one(spj, {
		fields: [rak.tahun, rak.skpdId, rak.kodeSubSkpd, rak.kodeSubGiat, rak.kodeAkun],
		references: [spj.tahun, spj.skpdId, spj.kodeSubSkpd, spj.kodeSubGiat, spj.kode],
		relationName: 'rak_spj'
	}),
	createdByUser: one(user, {
		fields: [rak.createdBy],
		references: [user.id],
		relationName: 'rak_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rak.updatedBy],
		references: [user.id],
		relationName: 'rak_updated_by'
	})
}));
