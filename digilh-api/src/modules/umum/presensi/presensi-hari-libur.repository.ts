import { and, eq, gte, inArray, lte, sql } from 'drizzle-orm';

import { type DbTransaction, db } from '@core/lib/db';

import type { PresensiHariLiburInsert, PresensiHariLiburRow } from './presensi.model';
import { presensiHariLibur } from './presensi.schema';

export interface FindManyHariLiburOptions {
	tanggalMulai?: string;
	tanggalSelesai?: string;
	limit?: number;
	offset?: number;
}

export interface FindManyHariLiburParams {
	options: FindManyHariLiburOptions;
	client?: typeof db | DbTransaction;
}

export const findManyHariLibur = async (
	params: FindManyHariLiburParams
): Promise<PresensiHariLiburRow[]> => {
	const { options, client = db } = params;
	const { tanggalMulai, tanggalSelesai, limit, offset } = options;
	const filters = [];

	if (tanggalMulai && tanggalSelesai) {
		filters.push(gte(presensiHariLibur.tanggal, tanggalMulai));
		filters.push(lte(presensiHariLibur.tanggal, tanggalSelesai));
	}

	const whereCondition = filters.length > 0 ? and(...filters) : undefined;

	const result = await client.query.presensiHariLibur.findMany({
		where: whereCondition,
		orderBy: (hariLibur, { desc }) => [desc(hariLibur.tanggal)],
		limit,
		offset
	});

	return result;
};

export interface CountHariLiburOptions {
	tanggalMulai?: string;
	tanggalSelesai?: string;
}

export interface CountHariLiburParams {
	options?: CountHariLiburOptions;
	client?: typeof db | DbTransaction;
}

export const countHariLibur = async (params: CountHariLiburParams) => {
	const { options, client = db } = params;
	const filters = [];

	if (options?.tanggalMulai && options?.tanggalSelesai) {
		filters.push(gte(presensiHariLibur.tanggal, options.tanggalMulai));
		filters.push(lte(presensiHariLibur.tanggal, options.tanggalSelesai));
	}

	const whereCondition = filters.length > 0 ? and(...filters) : undefined;

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(presensiHariLibur)
		.where(whereCondition);

	return Number(result[0].count);
};

export interface FindHariLiburByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findHariLiburById = async (
	params: FindHariLiburByIdParams
): Promise<PresensiHariLiburRow[]> => {
	const { id, client = db } = params;
	return client.query.presensiHariLibur.findMany({
		where: eq(presensiHariLibur.id, id),
		orderBy: (hl, { asc }) => [asc(hl.tanggal)]
	});
};

export interface FindHariLiburByTanggalParams {
	tanggal: string;
	client?: typeof db | DbTransaction;
}

export const findHariLiburByTanggal = async (
	params: FindHariLiburByTanggalParams
): Promise<PresensiHariLiburRow | undefined> => {
	const { tanggal, client = db } = params;
	return client.query.presensiHariLibur.findFirst({ where: eq(presensiHariLibur.tanggal, tanggal) });
};

export interface InsertManyHariLiburParams {
	data: PresensiHariLiburInsert[];
	client?: typeof db | DbTransaction;
}

export const insertManyHariLibur = async (
	params: InsertManyHariLiburParams
): Promise<PresensiHariLiburRow[]> => {
	const { data, client = db } = params;
	return client.insert(presensiHariLibur).values(data).returning();
};

export interface UpdateHariLiburParams {
	id: string;
	data: Partial<PresensiHariLiburInsert>;
	client?: typeof db | DbTransaction;
}

export const updateHariLibur = async (params: UpdateHariLiburParams) => {
	const { id, data, client = db } = params;
	return await client
		.update(presensiHariLibur)
		.set(data)
		.where(eq(presensiHariLibur.id, id))
		.returning();
};

export interface DeleteHariLiburParams {
	id: string;
	client?: typeof db | DbTransaction;
	tanggal?: string[];
}

export const deleteHariLibur = async (
	params: DeleteHariLiburParams
): Promise<PresensiHariLiburRow[]> => {
	const { id, client = db, tanggal } = params;
	const condition = [eq(presensiHariLibur.id, id)];

	if (tanggal && tanggal.length > 0) {
		condition.push(inArray(presensiHariLibur.tanggal, tanggal));
	}
	const whereCondition = condition.length > 1 ? and(...condition) : condition[0];

	return await client.delete(presensiHariLibur).where(whereCondition).returning();
};
