import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { spj } from '@/modules/schema';

import type { UpsertSpjSipdParams } from './spj.model';

export const upsertSpjSipd = async (params: UpsertSpjSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(spj)
		.values(items)
		.onConflictDoUpdate({
			target: [spj.tahun, spj.skpdId, spj.kodeUrut],
			set: {
				uraian: sql`excluded.${sql.raw(spj.uraian.name)}`,
				kode: sql`excluded.${sql.raw(spj.kode.name)}`,
				kodeSubSkpd: sql`excluded.${sql.raw(spj.kodeSubSkpd.name)}`,
				kodeSubGiat: sql`excluded.${sql.raw(spj.kodeSubGiat.name)}`,
				pagu: sql`excluded.${sql.raw(spj.pagu.name)}`,
				anggaran: sql`excluded.${sql.raw(spj.anggaran.name)}`,
				sisa: sql`excluded.${sql.raw(spj.sisa.name)}`,
				realisasi: sql`excluded.${sql.raw(spj.realisasi.name)}`,
				lsGaji: sql`excluded.${sql.raw(spj.lsGaji.name)}`,
				lsLain: sql`excluded.${sql.raw(spj.lsLain.name)}`,
				upGuTu: sql`excluded.${sql.raw(spj.upGuTu.name)}`,
				realisasiTotal: sql`excluded.${sql.raw(spj.realisasiTotal.name)}`,
				lsGajiTotal: sql`excluded.${sql.raw(spj.lsGajiTotal.name)}`,
				lsLainTotal: sql`excluded.${sql.raw(spj.lsLainTotal.name)}`,
				upGuTuTotal: sql`excluded.${sql.raw(spj.upGuTuTotal.name)}`,
				updatedBy: sql`excluded.${sql.raw(spj.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: spj.id });
};
