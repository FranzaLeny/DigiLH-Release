import { and, desc, eq, exists, gte, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import type { RkaPembiayaanInsert } from './rka-pembiayaan.model';
import { rkaPembiayaan } from './rka-pembiayaan.schema';

export const findManyRkaPembiayaan = async (params: {
	jadwalId: string;
	limit?: number;
	offset?: number;
	client?: typeof db | DbTransaction;
}) => {
	const { jadwalId, limit, offset, client = db } = params;

	const queryBuilder = client
		.select({
			id: rkaPembiayaan.id,
			tahun: rkaPembiayaan.tahun,
			akunId: rkaPembiayaan.akunId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
			uraian: rkaPembiayaan.uraian,
			keterangan: rkaPembiayaan.keterangan,
			volume: rkaPembiayaan.volume,
			satuan: rkaPembiayaan.satuan,
			koefisien: rkaPembiayaan.koefisien,
			nilai: rkaPembiayaan.nilai,
			total: rkaPembiayaan.total,
			unitId: rkaPembiayaan.unitId,
			skpdId: rkaPembiayaan.skpdId,
			kodeSkpd: skpd.kode,
			namaSkpd: skpd.nama,
			rkaSkpdId: rkaPembiayaan.rkaSkpdId,
			jadwalId: rkaPembiayaan.jadwalId
		})
		.from(rkaPembiayaan)
		.innerJoin(akun, eq(rkaPembiayaan.akunId, akun.id))
		.innerJoin(skpd, eq(rkaPembiayaan.skpdId, skpd.id))
		.where(eq(rkaPembiayaan.jadwalId, jadwalId))
		.orderBy(desc(rkaPembiayaan.createdAt));

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export const countRkaPembiayaan = async (params: {
	jadwalId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { jadwalId, client = db } = params;
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaPembiayaan)
		.where(eq(rkaPembiayaan.jadwalId, jadwalId));

	return Number(result[0].count);
};

export const findRkaPembiayaanById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;

	const result = await client
		.select({
			id: rkaPembiayaan.id,
			tahun: rkaPembiayaan.tahun,
			akunId: rkaPembiayaan.akunId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
			uraian: rkaPembiayaan.uraian,
			keterangan: rkaPembiayaan.keterangan,
			volume: rkaPembiayaan.volume,
			satuan: rkaPembiayaan.satuan,
			koefisien: rkaPembiayaan.koefisien,
			nilai: rkaPembiayaan.nilai,
			total: rkaPembiayaan.total,
			unitId: rkaPembiayaan.unitId,
			skpdId: rkaPembiayaan.skpdId,
			kodeSkpd: skpd.kode,
			namaSkpd: skpd.nama,
			rkaSkpdId: rkaPembiayaan.rkaSkpdId,
			jadwalId: rkaPembiayaan.jadwalId
		})
		.from(rkaPembiayaan)
		.innerJoin(akun, eq(rkaPembiayaan.akunId, akun.id))
		.innerJoin(skpd, eq(rkaPembiayaan.skpdId, skpd.id))
		.where(eq(rkaPembiayaan.id, id))
		.limit(1);

	return result[0];
};

export const findRkaPembiayaanJadwalStatus = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const result = await client
		.select({
			id: rkaPembiayaan.id,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai
		})
		.from(rkaPembiayaan)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaPembiayaan.jadwalId))
		.where(eq(rkaPembiayaan.id, id))
		.limit(1);
	return result[0];
};

export const insertRkaPembiayaan = async (params: {
	data: RkaPembiayaanInsert;
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaPembiayaan).values(data).returning();
	return result[0];
};

export const updateRkaPembiayaan = async (params: {
	id: string;
	data: Partial<RkaPembiayaanInsert>;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean };
}) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaPembiayaan.id, id)];

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaPembiayaan.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaPembiayaan)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const deleteRkaPembiayaan = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean };
}) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaPembiayaan.id, id)];

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaPembiayaan.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.delete(rkaPembiayaan)
		.where(and(...conditions))
		.returning();
	return result[0];
};
