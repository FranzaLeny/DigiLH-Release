import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rakSkpd } from '@/modules/schema';

import type { UpsertRakSkpdSipdParams } from './rak-skpd.model';

export const upsertRakSkpdSipd = async (params: UpsertRakSkpdSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rakSkpd)
		.values(items)
		.onConflictDoUpdate({
			target: [rakSkpd.skpdId, rakSkpd.jadwalId],
			set: {
				daerahId: sql`excluded.${sql.raw(rakSkpd.daerahId.name)}`,
				kodeSkpd: sql`excluded.${sql.raw(rakSkpd.kodeSkpd.name)}`,
				namaSkpd: sql`excluded.${sql.raw(rakSkpd.namaSkpd.name)}`,
				nilai: sql`excluded.${sql.raw(rakSkpd.nilai.name)}`,
				nilaiRak: sql`excluded.${sql.raw(rakSkpd.nilaiRak.name)}`,
				status: sql`excluded.${sql.raw(rakSkpd.status.name)}`,
				tahun: sql`excluded.${sql.raw(rakSkpd.tahun.name)}`,
				sipdJadwalId: sql`excluded.${sql.raw(rakSkpd.sipdJadwalId.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(rakSkpd.sipdDaerahId.name)}`,
				sipdSkpdId: sql`excluded.${sql.raw(rakSkpd.sipdSkpdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rakSkpd.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rakSkpd.id });
};
