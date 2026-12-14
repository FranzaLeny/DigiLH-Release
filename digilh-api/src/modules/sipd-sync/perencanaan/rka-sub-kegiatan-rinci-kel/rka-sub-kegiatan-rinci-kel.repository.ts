import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaSubGiatRinciKel } from '@/modules/schema';

import type { UpsertRkaSubGiatRinciKelSipdParams } from './rka-sub-kegiatan-rinci-kel.model';

export const upsertRkaSubGiatRinciKelSipd = async (params: UpsertRkaSubGiatRinciKelSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatRinciKel)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatRinciKel.id],
			set: {
				nama: sql`excluded.${sql.raw(rkaSubGiatRinciKel.nama.name)}`,
				isPaket: sql`excluded.${sql.raw(rkaSubGiatRinciKel.isPaket.name)}`,
				namaJenisBarjas: sql`excluded.${sql.raw(rkaSubGiatRinciKel.namaJenisBarjas.name)}`,
				namaMetodeBarjas: sql`excluded.${sql.raw(rkaSubGiatRinciKel.namaMetodeBarjas.name)}`,
				rkaSubGiatAktifId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.rkaSubGiatAktifId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.sipdId.name)}`,
				sipdUnikId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.sipdUnikId.name)}`,
				sipdDanaId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.sipdDanaId.name)}`,
				sipdJenisBarjasId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.sipdJenisBarjasId.name)}`,
				sipdMetodeBarjasId: sql`excluded.${sql.raw(rkaSubGiatRinciKel.sipdMetodeBarjasId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatRinciKel.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatRinciKel.id });
};
