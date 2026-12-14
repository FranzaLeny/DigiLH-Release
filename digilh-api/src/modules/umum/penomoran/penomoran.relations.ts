import { relations } from 'drizzle-orm';

import { user } from '@modules/sistem/auth/auth.schema';
import { perjalananDinas } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { jenisNaskah, penomoran } from './penomoran.schema';

export const penomoranRelations = relations(penomoran, ({ many, one }) => ({
	skpd: one(skpd, {
		fields: [penomoran.skpdId],
		references: [skpd.id],
		relationName: 'penomoran_skpd'
	}),
	perjalananDinas: many(perjalananDinas, { relationName: 'perjalanan_dinas_penomoran' }),
	perjalananDinasSpd: many(perjalananDinas, { relationName: 'perjalanan_dinas_spd_penomoran' }),
	createdByUser: one(user, {
		fields: [penomoran.createdBy],
		references: [user.id],
		relationName: 'penomoran_created_by'
	}),
	updatedByUser: one(user, {
		fields: [penomoran.updatedBy],
		references: [user.id],
		relationName: 'penomoran_updated_by'
	}),
	jenisNaskah: one(jenisNaskah, {
		fields: [penomoran.jenisNaskahId],
		references: [jenisNaskah.id],
		relationName: 'penomoran_jenis_naskah'
	})
}));
