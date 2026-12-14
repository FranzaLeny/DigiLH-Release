import { and, desc, eq, exists, gte, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';

import type { RkaPendapatanInsert } from './rka-pendapatan.model';
import { rkaPendapatan } from './rka-pendapatan.schema';

export const findManyRkaPendapatan = async (params: {
	skpdId: string;
	jadwalId: string;
	unitId?: string;
	limit?: number;
	offset?: number;
	client?: typeof db | DbTransaction;
}) => {
	const { skpdId, jadwalId, unitId, limit, offset, client = db } = params;
	const conditions = [eq(rkaPendapatan.skpdId, skpdId), eq(rkaPendapatan.jadwalId, jadwalId)];

	if (unitId !== undefined) {
		conditions.push(eq(rkaPendapatan.unitId, unitId));
	}

	const queryBuilder = client
		.select({
			id: rkaPendapatan.id,
			tahun: rkaPendapatan.tahun,
			daerahId: rkaPendapatan.daerahId,
			unitId: rkaPendapatan.unitId,
			skpdId: rkaPendapatan.skpdId,
			rkaSkpdId: rkaPendapatan.rkaSkpdId,
			akunId: rkaPendapatan.akunId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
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
			totalMurni: rkaPendapatan.totalMurni,
			jadwalId: rkaPendapatan.jadwalId
		})
		.from(rkaPendapatan)
		.innerJoin(akun, eq(rkaPendapatan.akunId, akun.id))
		.where(and(...conditions))
		.orderBy(desc(rkaPendapatan.createdAt));

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export const countRkaPendapatan = async (params: {
	skpdId: string;
	jadwalId: string;
	unitId?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { skpdId, jadwalId, unitId, client = db } = params;
	const conditions = [eq(rkaPendapatan.skpdId, skpdId), eq(rkaPendapatan.jadwalId, jadwalId)];

	if (unitId !== undefined) {
		conditions.push(eq(rkaPendapatan.unitId, unitId));
	}

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaPendapatan)
		.where(and(...conditions));

	return Number(result[0].count);
};

export const findRkaPendapatanById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;

	const result = await client
		.select({
			id: rkaPendapatan.id,
			tahun: rkaPendapatan.tahun,
			daerahId: rkaPendapatan.daerahId,
			unitId: rkaPendapatan.unitId,
			skpdId: rkaPendapatan.skpdId,
			rkaSkpdId: rkaPendapatan.rkaSkpdId,
			akunId: rkaPendapatan.akunId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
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
			totalMurni: rkaPendapatan.totalMurni,
			jadwalId: rkaPendapatan.jadwalId
		})
		.from(rkaPendapatan)
		.innerJoin(akun, eq(rkaPendapatan.akunId, akun.id))
		.where(eq(rkaPendapatan.id, id))
		.limit(1);

	return result[0];
};

export const findRkaPendapatanJadwalStatus = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const result = await client
		.select({
			id: rkaPendapatan.id,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai
		})
		.from(rkaPendapatan)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaPendapatan.jadwalId))
		.where(eq(rkaPendapatan.id, id))
		.limit(1);
	return result[0];
};

export const insertRkaPendapatan = async (params: {
	data: RkaPendapatanInsert;
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaPendapatan).values(data).returning();
	return result[0];
};

export const updateRkaPendapatan = async (params: {
	id: string;
	data: Partial<RkaPendapatanInsert>;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean };
}) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaPendapatan.id, id)];

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaPendapatan.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaPendapatan)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const deleteRkaPendapatan = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean };
}) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaPendapatan.id, id)];

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaPendapatan.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.delete(rkaPendapatan)
		.where(and(...conditions))
		.returning();
	return result[0];
};
