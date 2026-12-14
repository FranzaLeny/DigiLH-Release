import { relations } from 'drizzle-orm';

import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import { rkaPembiayaan } from './rka-pembiayaan.schema';

export const rkaPembiayaanRelations = relations(rkaPembiayaan, ({ one }) => ({
	unit: one(skpd, { fields: [rkaPembiayaan.unitId], references: [skpd.id] }),
	skpd: one(skpd, { fields: [rkaPembiayaan.skpdId], references: [skpd.id] }),
	rkaSkpd: one(rkaSkpd, { fields: [rkaPembiayaan.rkaSkpdId], references: [rkaSkpd.id] }),
	akun: one(akun, { fields: [rkaPembiayaan.akunId], references: [akun.id] }),
	jadwal: one(rkaJadwal, { fields: [rkaPembiayaan.jadwalId], references: [rkaJadwal.id] }),
	daerah: one(daerah, { fields: [rkaPembiayaan.daerahId], references: [daerah.id] })
}));
