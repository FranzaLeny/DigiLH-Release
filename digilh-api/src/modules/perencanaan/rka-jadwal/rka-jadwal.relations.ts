import { relations } from 'drizzle-orm';

import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { user } from '@modules/sistem/auth/auth.schema';

import { rkaJadwal } from './rka-jadwal.schema';

export const rkaJadwalRelations = relations(rkaJadwal, ({ one, many }) => ({
	tahapan: one(tahapan, {
		fields: [rkaJadwal.tahapId],
		references: [tahapan.id],
		relationName: 'rka_jadwal_tahap'
	}),
	rkaGiat: many(rkaGiat, { relationName: 'rka_giat_jadwal' }),
	rkaSubGiat: many(rkaSubGiat, { relationName: 'rka_sub_giat_jadwal' }),
	rkaSubGiatMurni: many(rkaSubGiat, { relationName: 'rka_sub_giat_jadwal_murni' }),
	createdByUser: one(user, {
		fields: [rkaJadwal.createdBy],
		references: [user.id],
		relationName: 'rka_jadwal_created_by'
	}),
	updatedByUser: one(user, {
		fields: [rkaJadwal.updatedBy],
		references: [user.id],
		relationName: 'rka_jadwal_updated_by'
	})
}));
