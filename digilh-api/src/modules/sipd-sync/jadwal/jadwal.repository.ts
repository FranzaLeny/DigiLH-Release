import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rkaJadwal } from '@/modules/schema';

import type { UpsertSipdParams } from './jadwal.model';

export const upsertDataSipd = async (params: UpsertSipdParams) => {
	const { items, client = db } = params;
	// Jika jadwal yang disingkron adalah jadwal penatausahaan maka tidak boleh update data perencanaan demikian pula sebaliknya
	const isPeta = items.some((item) => item.sipdJadwalPenatausahaanId);
	return await client
		.insert(rkaJadwal)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaJadwal.id],
			set: {
				sipdId: sql`excluded.${sql.raw(rkaJadwal.sipdId.name)}`,
				...(isPeta && {
					sipdJadwalPenatausahaanId: sql`excluded.${sql.raw(rkaJadwal.sipdJadwalPenatausahaanId.name)}`,
					jadwalPenatausahaanId: sql`excluded.${sql.raw(rkaJadwal.jadwalPenatausahaanId.name)}`
				}),
				...(!isPeta && {
					waktuMulai: sql`excluded.${sql.raw(rkaJadwal.waktuMulai.name)}`,
					waktuSelesai: sql`excluded.${sql.raw(rkaJadwal.waktuSelesai.name)}`,
					status: sql`excluded.${sql.raw(rkaJadwal.status.name)}`
				}),
				isSipd: sql`excluded.${sql.raw(rkaJadwal.isSipd.name)}`
			}
		})
		.returning({ id: rkaJadwal.id });
};
