import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { skpd } from '@/modules/schema';

import type { UpsertSkpdSipdParams } from './skpd.model';

export const upsertSkpdSipd = async (params: UpsertSkpdSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(skpd)
		.values(items)
		.onConflictDoUpdate({
			target: [skpd.id],
			set: {
				kode: sql`excluded.${sql.raw(skpd.kode.name)}`,
				skpdId: sql`excluded.${sql.raw(skpd.skpdId.name)}`,
				nama: sql`excluded.${sql.raw(skpd.nama.name)}`,
				singkatan: sql`excluded.${sql.raw(skpd.singkatan.name)}`,
				isSkpd: sql`excluded.${sql.raw(skpd.isSkpd.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(skpd.sipdDaerahId.name)}`,
				sipdKecamatanId: sql`excluded.${sql.raw(skpd.sipdKecamatanId.name)}`,
				sipdId: sql`excluded.${sql.raw(skpd.sipdId.name)}`,
				sipdSkpdId: sql`excluded.${sql.raw(skpd.sipdSkpdId.name)}`,
				sipdBidurIds: sql`excluded.${sql.raw(skpd.sipdBidurIds.name)}`,
				updatedBy: sql`excluded.${sql.raw(skpd.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: skpd.id });
};
