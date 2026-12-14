import { relations } from 'drizzle-orm';

import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { rkaPendapatan } from './rka-pendapatan.schema';

export const rkaPendapatanRelations = relations(rkaPendapatan, ({ one }) => ({
	unit: one(skpd, { fields: [rkaPendapatan.unitId], references: [skpd.id] }),
	skpd: one(skpd, { fields: [rkaPendapatan.skpdId], references: [skpd.id] }),
	rkaSkpd: one(rkaSkpd, { fields: [rkaPendapatan.rkaSkpdId], references: [rkaSkpd.id] }),
	akun: one(akun, { fields: [rkaPendapatan.akunId], references: [akun.id] }),
	jadwal: one(rkaJadwal, { fields: [rkaPendapatan.jadwalId], references: [rkaJadwal.id] }),
	daerah: one(daerah, { fields: [rkaPendapatan.daerahId], references: [daerah.id] })
}));
