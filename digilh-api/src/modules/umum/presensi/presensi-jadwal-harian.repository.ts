import { sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PresensiJadwalHarianInsert } from './presensi.model';
import { presensiJadwalHarian } from './presensi.schema';

export const insertJadwalHarian = async (
	data: PresensiJadwalHarianInsert[],
	client: typeof db | DbTransaction = db
) => {
	if (data.length === 0) return [];
	return client
		.insert(presensiJadwalHarian)
		.values(data)
		.onConflictDoUpdate({
			target: [presensiJadwalHarian.pengaturanId, presensiJadwalHarian.hari],
			set: {
				jamMasuk: sql`EXCLUDED.${sql.raw(presensiJadwalHarian.jamMasuk.name)}`,
				jamPulang: sql`EXCLUDED.${sql.raw(presensiJadwalHarian.jamPulang.name)}`,
				jamIstirahatMulai: sql`EXCLUDED.${sql.raw(presensiJadwalHarian.jamIstirahatMulai.name)}`,
				jamIstirahatSelesai: sql`EXCLUDED.${sql.raw(presensiJadwalHarian.jamIstirahatSelesai.name)}`,
				isLibur: sql`EXCLUDED.${sql.raw(presensiJadwalHarian.isLibur.name)}`
			}
		})
		.returning();
};
