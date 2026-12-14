import { relations } from 'drizzle-orm';

import { dokumenPublik } from '@modules/layanan/dokumen-publik/dokumen-publik.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { labBakuMutu, labMetodeParameter, labParameter } from './lab-parameter.schema';

export const labParameterRelations = relations(labParameter, ({ many, one }) => ({
	metode: many(labMetodeParameter),
	bakuMutu: many(labBakuMutu),
	creator: one(user, { fields: [labParameter.createdBy], references: [user.id] }),
	updater: one(user, { fields: [labParameter.updatedBy], references: [user.id] })
}));

export const labMetodeParameterRelations = relations(labMetodeParameter, ({ one }) => ({
	parameter: one(labParameter, {
		fields: [labMetodeParameter.parameterId],
		references: [labParameter.id]
	}),
	instruksiKerjaDokumen: one(dokumenPublik, {
		fields: [labMetodeParameter.instruksiKerjaDokumenId],
		references: [dokumenPublik.id]
	}),
	creator: one(user, { fields: [labMetodeParameter.createdBy], references: [user.id] }),
	updater: one(user, { fields: [labMetodeParameter.updatedBy], references: [user.id] })
}));

export const labBakuMutuRelations = relations(labBakuMutu, ({ one }) => ({
	parameter: one(labParameter, { fields: [labBakuMutu.parameterId], references: [labParameter.id] }),
	creator: one(user, { fields: [labBakuMutu.createdBy], references: [user.id] }),
	updater: one(user, { fields: [labBakuMutu.updatedBy], references: [user.id] })
}));
