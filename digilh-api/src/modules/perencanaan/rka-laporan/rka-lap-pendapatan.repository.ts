import { and, eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaPendapatan } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.schema';

import type { LapRkaPendapatanQuery } from './rka-lap-pendapatan.model';

export interface FindManyRkaPendapatanForLaporanParams extends LapRkaPendapatanQuery {
	client?: typeof db | DbTransaction;
}

export const findManyRkaPendapatanForLaporan = async (
	params: FindManyRkaPendapatanForLaporanParams
) => {
	const { rkaSkpdId, skpdId, jadwalId, client = db } = params;

	const conditions = [];
	if (rkaSkpdId) {
		conditions.push(eq(rkaPendapatan.rkaSkpdId, rkaSkpdId));
	} else if (skpdId && jadwalId) {
		conditions.push(eq(rkaPendapatan.skpdId, skpdId), eq(rkaPendapatan.jadwalId, jadwalId));
	}

	if (conditions.length === 0) return [];

	return client
		.select({
			id: rkaPendapatan.id,
			akunId: rkaPendapatan.akunId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
			akunLevel: akun.level,
			uraian: rkaPendapatan.uraian,
			keterangan: rkaPendapatan.keterangan,
			volume: rkaPendapatan.volume,
			satuan: rkaPendapatan.satuan,
			koefisien: rkaPendapatan.koefisien,
			nilai: rkaPendapatan.nilai,
			total: rkaPendapatan.total,
			volumeMurni: rkaPendapatan.volumeMurni,
			satuanMurni: rkaPendapatan.satuanMurni,
			koefisienMurni: rkaPendapatan.koefisienMurni,
			nilaiMurni: rkaPendapatan.nilaiMurni,
			totalMurni: rkaPendapatan.totalMurni
		})
		.from(rkaPendapatan)
		.innerJoin(akun, eq(rkaPendapatan.akunId, akun.id))
		.where(and(...conditions));
};
