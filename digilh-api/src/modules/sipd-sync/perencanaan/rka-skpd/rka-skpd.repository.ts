import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaSkpd, rkaSkpdKepala } from '@/modules/schema';

import type { UpsertRkaSkpdKepalaSipdParams, UpsertRkaSkpdSipdParams } from './rka-skpd.model';

export const upsertRkaSkpdSipd = async (params: UpsertRkaSkpdSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSkpd)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSkpd.id],
			set: {
				tahun: sql`excluded.${sql.raw(rkaSkpd.tahun.name)}`,
				daerahId: sql`excluded.${sql.raw(rkaSkpd.daerahId.name)}`,
				skpdId: sql`excluded.${sql.raw(rkaSkpd.skpdId.name)}`,
				unitId: sql`excluded.${sql.raw(rkaSkpd.unitId.name)}`,
				batasanPagu: sql`excluded.${sql.raw(rkaSkpd.batasanPagu.name)}`,
				paguMurni: sql`excluded.${sql.raw(rkaSkpd.paguMurni.name)}`,
				pagu: sql`excluded.${sql.raw(rkaSkpd.pagu.name)}`,
				jadwalId: sql`excluded.${sql.raw(rkaSkpd.jadwalId.name)}`,
				jadwalMurniId: sql`excluded.${sql.raw(rkaSkpd.jadwalMurniId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSkpd.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSkpd.id });
};

export const upsertRkaSkpdKepalaSipd = async (params: UpsertRkaSkpdKepalaSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSkpdKepala)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSkpdKepala.id],
			set: {
				rkaSkpdId: sql`excluded.${sql.raw(rkaSkpdKepala.rkaSkpdId.name)}`,
				skpdId: sql`excluded.${sql.raw(rkaSkpdKepala.skpdId.name)}`,
				subSkpdId: sql`excluded.${sql.raw(rkaSkpdKepala.subSkpdId.name)}`,
				kepalaSkpdPegawaiId: sql`excluded.${sql.raw(rkaSkpdKepala.kepalaSkpdPegawaiId.name)}`,
				jabatanKepalaSkpd: sql`excluded.${sql.raw(rkaSkpdKepala.jabatanKepalaSkpd.name)}`,
				namaKepalaSkpd: sql`excluded.${sql.raw(rkaSkpdKepala.namaKepalaSkpd.name)}`,
				nipKepalaSkpd: sql`excluded.${sql.raw(rkaSkpdKepala.nipKepalaSkpd.name)}`,
				pangkatKepalaSkpd: sql`excluded.${sql.raw(rkaSkpdKepala.pangkatKepalaSkpd.name)}`
			}
		})
		.returning({ id: rkaSkpdKepala.id });
};
