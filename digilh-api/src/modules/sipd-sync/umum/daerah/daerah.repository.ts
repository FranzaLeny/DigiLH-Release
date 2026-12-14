import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { daerah } from '@/modules/schema';

import type { UpsertDaerahSipdParams } from './daerah.model';

export const upsertDaerahSipd = async (params: UpsertDaerahSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(daerah)
		.values(items)
		.onConflictDoUpdate({
			target: [daerah.id],
			set: {
				namaDaerah: sql`excluded.${sql.raw(daerah.namaDaerah.name)}`,
				level: sql`excluded.${sql.raw(daerah.level.name)}`,
				propId: sql`excluded.${sql.raw(daerah.propId.name)}`,
				kabKotaId: sql`excluded.${sql.raw(daerah.kabKotaId.name)}`,
				camatId: sql`excluded.${sql.raw(daerah.camatId.name)}`,
				lurahId: sql`excluded.${sql.raw(daerah.lurahId.name)}`,
				sipdIdProp: sql`excluded.${sql.raw(daerah.sipdIdProp.name)}`,
				sipdIdKabKota: sql`excluded.${sql.raw(daerah.sipdIdKabKota.name)}`,
				sipdIdCamat: sql`excluded.${sql.raw(daerah.sipdIdCamat.name)}`,
				sipdIdLurah: sql`excluded.${sql.raw(daerah.sipdIdLurah.name)}`,
				isDesa: sql`excluded.${sql.raw(daerah.isDesa.name)}`,
				status: sql`excluded.${sql.raw(daerah.status.name)}`,
				updatedBy: sql`excluded.${sql.raw(daerah.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: daerah.id });
};
