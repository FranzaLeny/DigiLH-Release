import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaPendapatan } from '@/modules/schema';

import type { UpsertRkaPendapatanSipdParams } from './rka-pendapatan.model';

export const upsertRkaPendapatanSipd = async (params: UpsertRkaPendapatanSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaPendapatan)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaPendapatan.id],
			set: {
				tahun: sql`excluded.${sql.raw(rkaPendapatan.tahun.name)}`,
				daerahId: sql`excluded.${sql.raw(rkaPendapatan.daerahId.name)}`,
				unitId: sql`excluded.${sql.raw(rkaPendapatan.unitId.name)}`,
				skpdId: sql`excluded.${sql.raw(rkaPendapatan.skpdId.name)}`,
				rkaSkpdId: sql`excluded.${sql.raw(rkaPendapatan.rkaSkpdId.name)}`,
				akunId: sql`excluded.${sql.raw(rkaPendapatan.akunId.name)}`,
				uraian: sql`excluded.${sql.raw(rkaPendapatan.uraian.name)}`,
				keterangan: sql`excluded.${sql.raw(rkaPendapatan.keterangan.name)}`,
				volume: sql`excluded.${sql.raw(rkaPendapatan.volume.name)}`,
				satuan: sql`excluded.${sql.raw(rkaPendapatan.satuan.name)}`,
				koefisien: sql`excluded.${sql.raw(rkaPendapatan.koefisien.name)}`,
				nilai: sql`excluded.${sql.raw(rkaPendapatan.nilai.name)}`,
				total: sql`excluded.${sql.raw(rkaPendapatan.total.name)}`,
				volumeMurni: sql`excluded.${sql.raw(rkaPendapatan.volumeMurni.name)}`,
				satuanMurni: sql`excluded.${sql.raw(rkaPendapatan.satuanMurni.name)}`,
				koefisienMurni: sql`excluded.${sql.raw(rkaPendapatan.koefisienMurni.name)}`,
				nilaiMurni: sql`excluded.${sql.raw(rkaPendapatan.nilaiMurni.name)}`,
				totalMurni: sql`excluded.${sql.raw(rkaPendapatan.totalMurni.name)}`,
				jadwalId: sql`excluded.${sql.raw(rkaPendapatan.jadwalId.name)}`,
				jadwalMurniId: sql`excluded.${sql.raw(rkaPendapatan.jadwalMurniId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaPendapatan.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaPendapatan.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaPendapatan.id });
};
