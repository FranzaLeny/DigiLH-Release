import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { satuan } from '@/modules/schema';

import type { UpsertSatuanSipdParams } from './satuan.model';

export const upsertSatuanSipd = async (params: UpsertSatuanSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(satuan)
		.values(items)
		.onConflictDoUpdate({
			target: [satuan.id],
			set: {
				namaSatuan: sql`excluded.${sql.raw(satuan.namaSatuan.name)}`,
				sipdId: sql`excluded.${sql.raw(satuan.sipdId.name)}`,
				status: sql`excluded.${sql.raw(satuan.status.name)}`,
				updatedBy: sql`excluded.${sql.raw(satuan.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: satuan.id });
};
