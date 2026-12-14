import { eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PerjalananDinasLaporanInsert } from './perjalanan-dinas.model';
import { perjalananDinasLaporan } from './perjalanan-dinas.schema';

interface FindLaporanByPerjalananDinasIdParams {
	perjalananDinasId: string;
	client?: typeof db | DbTransaction;
}

export const findLaporanByPerjalananDinasId = async (
	params: FindLaporanByPerjalananDinasIdParams
) => {
	const { perjalananDinasId, client = db } = params;
	return client.query.perjalananDinasLaporan.findFirst({
		where: eq(perjalananDinasLaporan.perjalananDinasId, perjalananDinasId)
	});
};

interface UpsertLaporanPerjalananDinasParams {
	data: PerjalananDinasLaporanInsert;
	client?: typeof db | DbTransaction;
}

export const upsertLaporanPerjalananDinas = async (params: UpsertLaporanPerjalananDinasParams) => {
	const { data, client = db } = params;
	const result = await client
		.insert(perjalananDinasLaporan)
		.values(data)
		.onConflictDoUpdate({
			target: perjalananDinasLaporan.perjalananDinasId,
			set: {
				umum: data.umum,
				dasar: data.dasar,
				maksudTujuan: data.maksudTujuan,
				kegiatan: data.kegiatan,
				hasil: data.hasil,
				kesimpulan: data.kesimpulan,
				penutup: data.penutup,
				tempatTtd: data.tempatTtd,
				tanggalLaporan: data.tanggalLaporan,
				namaTtd: data.namaTtd,
				jabatanTtd: data.jabatanTtd,
				pangkatTtd: data.pangkatTtd,
				nipTtd: data.nipTtd,
				ttdLines: data.ttdLines,
				updatedAt: new Date(),
				updatedBy: data.updatedBy
			}
		})
		.returning();
	return result[0];
};
