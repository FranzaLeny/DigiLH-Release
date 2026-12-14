import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { tahapan } from '@/modules/schema';

import type { UpsertTahapanSipdParams } from './tahapan.model';

export const upsertTahapanSipd = async (params: UpsertTahapanSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(tahapan)
		.values(items)
		.onConflictDoUpdate({
			target: [tahapan.id],
			set: {
				namaTahap: sql`excluded.${sql.raw(tahapan.namaTahap.name)}`,
				statusTahap: sql`excluded.${sql.raw(tahapan.statusTahap.name)}`,
				tipeTahap: sql`excluded.${sql.raw(tahapan.tipeTahap.name)}`,
				status: sql`excluded.${sql.raw(tahapan.status.name)}`,
				updatedBy: sql`excluded.${sql.raw(tahapan.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: tahapan.id });
};
