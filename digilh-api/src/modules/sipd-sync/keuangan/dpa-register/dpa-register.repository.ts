import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { dpaRegister } from '@/modules/schema';

import type { UpsertDpaRegisterSipdParams } from './dpa-register.model';

export const upsertDpaRegisterSipd = async (params: UpsertDpaRegisterSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(dpaRegister)
		.values(items)
		.onConflictDoUpdate({
			target: [dpaRegister.skpdId, dpaRegister.jadwalId],
			set: {
				daerahId: sql`excluded.${sql.raw(dpaRegister.daerahId.name)}`,
				sipdJadwalId: sql`excluded.${sql.raw(dpaRegister.sipdJadwalId.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(dpaRegister.sipdDaerahId.name)}`,
				sipdSkpdId: sql`excluded.${sql.raw(dpaRegister.sipdSkpdId.name)}`,
				nomorDpa: sql`excluded.${sql.raw(dpaRegister.nomorDpa.name)}`,
				updatedBy: sql`excluded.${sql.raw(dpaRegister.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: dpaRegister.id });
};
