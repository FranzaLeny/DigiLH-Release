import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaSubGiatRinciKet } from '@/modules/schema';

import type { UpsertRkaSubGiatRinciKetSipdParams } from './rka-sub-kegiatan-rinci-ket.model';

export const upsertRkaSubGiatRinciKetSipd = async (params: UpsertRkaSubGiatRinciKetSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatRinciKet)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatRinciKet.id],
			set: {
				nama: sql`excluded.${sql.raw(rkaSubGiatRinciKet.nama.name)}`,
				rkaSubGiatAktifId: sql`excluded.${sql.raw(rkaSubGiatRinciKet.rkaSubGiatAktifId.name)}`,
				sipdKetSubBlId: sql`excluded.${sql.raw(rkaSubGiatRinciKet.sipdKetSubBlId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatRinciKet.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatRinciKet.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatRinciKet.id });
};
