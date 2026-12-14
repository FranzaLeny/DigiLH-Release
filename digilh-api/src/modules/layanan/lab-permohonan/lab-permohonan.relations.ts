import { relations } from 'drizzle-orm';

import {
	labMetodeParameter,
	labParameter
} from '@modules/layanan/lab-parameter/lab-parameter.schema';
import { labTitikPantau } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { labPermohonan, labPermohonanParameter } from './lab-permohonan.schema';

export const labPermohonanRelations = relations(labPermohonan, ({ many, one }) => ({
	parameter: many(labPermohonanParameter),
	titikPantau: one(labTitikPantau, {
		fields: [labPermohonan.titikPantauId],
		references: [labTitikPantau.id]
	}),
	creator: one(user, {
		fields: [labPermohonan.createdBy],
		references: [user.id],
		relationName: 'labPermohonanCreator'
	}),
	updater: one(user, {
		fields: [labPermohonan.updatedBy],
		references: [user.id],
		relationName: 'labPermohonanUpdater'
	})
}));

export const labPermohonanParameterRelations = relations(labPermohonanParameter, ({ one }) => ({
	permohonan: one(labPermohonan, {
		fields: [labPermohonanParameter.permohonanId],
		references: [labPermohonan.id]
	}),
	parameter: one(labParameter, {
		fields: [labPermohonanParameter.parameterId],
		references: [labParameter.id]
	}),
	metode: one(labMetodeParameter, {
		fields: [labPermohonanParameter.metodeId],
		references: [labMetodeParameter.id]
	}),
	creator: one(user, {
		fields: [labPermohonanParameter.createdBy],
		references: [user.id],
		relationName: 'labPermohonanParameterCreator'
	}),
	updater: one(user, {
		fields: [labPermohonanParameter.updatedBy],
		references: [user.id],
		relationName: 'labPermohonanParameterUpdater'
	})
}));
