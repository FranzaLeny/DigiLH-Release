import { and, eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaPembiayaan } from '@modules/perencanaan/rka-pembiayaan/rka-pembiayaan.schema';
import { rkaPendapatan } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.schema';

export interface FindManyPendapatanTotalsForRingkasanParams {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
	client?: typeof db | DbTransaction;
}

export const findManyPendapatanTotalsForRingkasan = async (
	params: FindManyPendapatanTotalsForRingkasanParams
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
			kodeAkun: akun.kodeAkun,
			total: rkaPendapatan.total,
			totalMurni: rkaPendapatan.totalMurni
		})
		.from(rkaPendapatan)
		.innerJoin(akun, eq(rkaPendapatan.akunId, akun.id))
		.where(and(...conditions));
};

export const findManyRkaPembiayaanByFilter = async (
	params: FindManyPendapatanTotalsForRingkasanParams
) => {
	const { rkaSkpdId, skpdId, jadwalId, client = db } = params;

	const conditions = [];
	if (rkaSkpdId) {
		conditions.push(eq(rkaPembiayaan.rkaSkpdId, rkaSkpdId));
	} else if (skpdId && jadwalId) {
		conditions.push(eq(rkaPembiayaan.skpdId, skpdId), eq(rkaPembiayaan.jadwalId, jadwalId));
	}

	if (conditions.length === 0) return [];

	return client
		.select({
			kodeAkun: akun.kodeAkun,
			uraian: rkaPembiayaan.uraian,
			total: rkaPembiayaan.total,
			skpdId: rkaPembiayaan.skpdId
		})
		.from(rkaPembiayaan)
		.innerJoin(akun, eq(rkaPembiayaan.akunId, akun.id))
		.where(and(...conditions));
};

export const findManyRkaPembiayaanBySkpdAndJadwal = async (params: {
	skpdId: string;
	jadwalId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { skpdId, jadwalId, client = db } = params;
	return client
		.select({ kodeAkun: akun.kodeAkun, uraian: rkaPembiayaan.uraian, total: rkaPembiayaan.total })
		.from(rkaPembiayaan)
		.innerJoin(akun, eq(rkaPembiayaan.akunId, akun.id))
		.where(and(eq(rkaPembiayaan.skpdId, skpdId), eq(rkaPembiayaan.jadwalId, jadwalId)));
};
