import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { mapSumberDanaTahun, sumberDana } from '@/modules/schema';

import type {
	UpsertMapSumberDanaTahunParams,
	UpsertSumberDanaSipdParams
} from './sumber-dana.model';

export const upsertSumberDanaSipd = async (params: UpsertSumberDanaSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(sumberDana)
		.values(items)
		.onConflictDoUpdate({
			target: [sumberDana.id],
			set: {
				kodeDana: sql`excluded.${sql.raw(sumberDana.kodeDana.name)}`,
				namaDana: sql`excluded.${sql.raw(sumberDana.namaDana.name)}`,
				level: sql`excluded.${sql.raw(sumberDana.level.name)}`,
				status: sql`excluded.${sql.raw(sumberDana.status.name)}`,
				setInput: sql`excluded.${sql.raw(sumberDana.setInput.name)}`,
				setKabKota: sql`excluded.${sql.raw(sumberDana.setKabKota.name)}`,
				setProv: sql`excluded.${sql.raw(sumberDana.setProv.name)}`,
				sipdId: sql`excluded.${sql.raw(sumberDana.sipdId.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(sumberDana.sipdDaerahId.name)}`,
				sipdJnsDanaId: sql`excluded.${sql.raw(sumberDana.sipdJnsDanaId.name)}`,
				sipdTypeDanaId: sql`excluded.${sql.raw(sumberDana.sipdTypeDanaId.name)}`,
				updatedBy: sql`excluded.${sql.raw(sumberDana.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: sumberDana.id });
};

export const upsertMapSumberDanaTahunSipd = async (params: UpsertMapSumberDanaTahunParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(mapSumberDanaTahun)
		.values(items)
		.onConflictDoNothing()
		.returning({ tahun: mapSumberDanaTahun.tahun, sumberDanaId: mapSumberDanaTahun.sumberDanaId });
};
