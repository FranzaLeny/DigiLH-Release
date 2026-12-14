import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import { rak } from '@modules/keuangan/rak/rak.schema';

import type { UpsertRakSipdParams } from './rak.model';

export const upsertRakSipd = async (params: UpsertRakSipdParams) => {
	const { items, client = db } = params;

	const [inserted] = await client
		.insert(rak)
		.values(items)
		.onConflictDoUpdate({
			target: [rak.jadwalId, rak.rkaSubGiatId, rak.kodeAkun],
			set: {
				nilai: sql`excluded.${sql.raw(rak.nilai.name)}`,
				nilaiRak: sql`excluded.${sql.raw(rak.nilaiRak.name)}`,
				rak: sql`excluded.${sql.raw(rak.rak.name)}`,
				updatedAt: sql`now()`,
				updatedBy: sql`excluded.${sql.raw(rak.updatedBy.name)}`,
				akunId: sql`excluded.${sql.raw(rak.akunId.name)}`,
				skpdId: sql`excluded.${sql.raw(rak.skpdId.name)}`,
				daerahId: sql`excluded.${sql.raw(rak.daerahId.name)}`,
				jadwalId: sql`excluded.${sql.raw(rak.jadwalId.name)}`,
				kodeSkpd: sql`excluded.${sql.raw(rak.kodeSkpd.name)}`,
				namaSkpd: sql`excluded.${sql.raw(rak.namaSkpd.name)}`,
				kodeSubSkpd: sql`excluded.${sql.raw(rak.kodeSubSkpd.name)}`,
				namaSubSkpd: sql`excluded.${sql.raw(rak.namaSubSkpd.name)}`,
				namaSubGiat: sql`excluded.${sql.raw(rak.namaSubGiat.name)}`,
				namaAkun: sql`excluded.${sql.raw(rak.namaAkun.name)}`,
				kodeBidangUrusan: sql`excluded.${sql.raw(rak.kodeBidangUrusan.name)}`,
				namaBidangUrusan: sql`excluded.${sql.raw(rak.namaBidangUrusan.name)}`,
				kodeUrusan: sql`excluded.${sql.raw(rak.kodeUrusan.name)}`,
				namaUrusan: sql`excluded.${sql.raw(rak.namaUrusan.name)}`,
				kodeProgram: sql`excluded.${sql.raw(rak.kodeProgram.name)}`,
				namaProgram: sql`excluded.${sql.raw(rak.namaProgram.name)}`,
				kodeGiat: sql`excluded.${sql.raw(rak.kodeGiat.name)}`,
				namaGiat: sql`excluded.${sql.raw(rak.namaGiat.name)}`,
				rkaSubGiatAktifId: sql`excluded.${sql.raw(rak.rkaSubGiatAktifId.name)}`
			}
		})
		.returning({ id: rak.id });

	return inserted;
};
