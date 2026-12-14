import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaPembiayaan } from '@/modules/schema';

import type { UpsertRkaPembiayaanSipdParams } from './rka-pembiayaan.model';

export const upsertRkaPembiayaanSipd = async (params: UpsertRkaPembiayaanSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaPembiayaan)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaPembiayaan.id],
			set: {
				tahun: sql`excluded.${sql.raw(rkaPembiayaan.tahun.name)}`,
				daerahId: sql`excluded.${sql.raw(rkaPembiayaan.daerahId.name)}`,
				akunId: sql`excluded.${sql.raw(rkaPembiayaan.akunId.name)}`,
				uraian: sql`excluded.${sql.raw(rkaPembiayaan.uraian.name)}`,
				keterangan: sql`excluded.${sql.raw(rkaPembiayaan.keterangan.name)}`,
				volume: sql`excluded.${sql.raw(rkaPembiayaan.volume.name)}`,
				satuan: sql`excluded.${sql.raw(rkaPembiayaan.satuan.name)}`,
				koefisien: sql`excluded.${sql.raw(rkaPembiayaan.koefisien.name)}`,
				nilai: sql`excluded.${sql.raw(rkaPembiayaan.nilai.name)}`,
				total: sql`excluded.${sql.raw(rkaPembiayaan.total.name)}`,
				murni: sql`excluded.${sql.raw(rkaPembiayaan.murni.name)}`,
				unitId: sql`excluded.${sql.raw(rkaPembiayaan.unitId.name)}`,
				skpdId: sql`excluded.${sql.raw(rkaPembiayaan.skpdId.name)}`,
				rkaSkpdId: sql`excluded.${sql.raw(rkaPembiayaan.rkaSkpdId.name)}`,
				jadwalId: sql`excluded.${sql.raw(rkaPembiayaan.jadwalId.name)}`,
				jadwalMurniId: sql`excluded.${sql.raw(rkaPembiayaan.jadwalMurniId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaPembiayaan.sipdId.name)}`,
				sipdIdUnik: sql`excluded.${sql.raw(rkaPembiayaan.sipdIdUnik.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(rkaPembiayaan.sipdDaerahId.name)}`,
				sipdUnitId: sql`excluded.${sql.raw(rkaPembiayaan.sipdUnitId.name)}`,
				sipdAkunId: sql`excluded.${sql.raw(rkaPembiayaan.sipdAkunId.name)}`,
				sipdJadwalId: sql`excluded.${sql.raw(rkaPembiayaan.sipdJadwalId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaPembiayaan.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaPembiayaan.id });
};
