import { and, asc, desc, eq, isNotNull, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { RkaJadwalColumnKey, RkaJadwalInsert } from './rka-jadwal.model';
import { rkaJadwal } from './rka-jadwal.schema';

export interface FindManyRkaJadwalOptions {
	limit?: number;
	offset?: number;
	search?: string;
	tahun?: number;
	isPerubahan?: number;
	isPeta?: boolean;
	tahapId?: string;
	status?: number;
	sort?: string | string[];
}

export interface CountRkaJadwalOptions {
	search?: string;
	tahun?: number;
	isPerubahan?: number;
	tahapId?: string;
	status?: number;
	isPeta?: boolean;
}

interface FindManyRkaJadwalParams {
	options: FindManyRkaJadwalOptions;
	client?: typeof db | DbTransaction;
}

export const findManyRkaJadwal = async (params: FindManyRkaJadwalParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		tahun,
		isPerubahan,
		isPeta,
		tahapId,
		status,
		sort
	} = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${rkaJadwal.namaSubTahap}, '') || ' ' || coalesce(${rkaJadwal.namaTahap}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = rkaJadwal[fieldName as RkaJadwalColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(rkaJadwal.waktuSelesai));
		}
	}

	if (tahun !== undefined) conditions.push(eq(rkaJadwal.tahun, tahun));
	if (isPerubahan !== undefined) conditions.push(eq(rkaJadwal.isPerubahan, isPerubahan));
	if (isPeta) conditions.push(isNotNull(rkaJadwal.sipdJadwalPenatausahaanId));
	if (tahapId !== undefined) conditions.push(eq(rkaJadwal.tahapId, tahapId));
	if (status !== undefined) conditions.push(eq(rkaJadwal.status, status));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: rkaJadwal.id,
			tahun: rkaJadwal.tahun,
			isPerubahan: rkaJadwal.isPerubahan,
			namaSubTahap: rkaJadwal.namaSubTahap,
			namaTahap: rkaJadwal.namaTahap,
			waktuMulai: rkaJadwal.waktuMulai,
			waktuSelesai: rkaJadwal.waktuSelesai,
			sipdJadwalPenatausahaanId: rkaJadwal.sipdJadwalPenatausahaanId,
			sipdJadwalPenatausahaan: rkaJadwal.sipdJadwalPenatausahaan,
			status: rkaJadwal.status
		})
		.from(rkaJadwal)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountRkaJadwalParams {
	options: CountRkaJadwalOptions;
	client?: typeof db | DbTransaction;
}

export const countRkaJadwal = async (params: CountRkaJadwalParams) => {
	const { options, client = db } = params;
	const { search, tahun, isPerubahan, tahapId, status, isPeta } = options;
	const conditions = [];

	if (search) {
		const searchExpr = sql`coalesce(${rkaJadwal.namaSubTahap}, '') || ' ' || coalesce(${rkaJadwal.namaTahap}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (tahun !== undefined) conditions.push(eq(rkaJadwal.tahun, tahun));
	if (isPerubahan !== undefined) conditions.push(eq(rkaJadwal.isPerubahan, isPerubahan));
	if (tahapId !== undefined) conditions.push(eq(rkaJadwal.tahapId, tahapId));
	if (status !== undefined) conditions.push(eq(rkaJadwal.status, status));
	if (isPeta) conditions.push(isNotNull(rkaJadwal.sipdJadwalPenatausahaanId));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaJadwal)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindRkaJadwalByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaJadwalById = async (params: FindRkaJadwalByIdParams) => {
	const { id, client = db } = params;

	return client.query.rkaJadwal.findFirst({
		where: eq(rkaJadwal.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface InsertRkaJadwalParams {
	data: RkaJadwalInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaJadwal = async (params: InsertRkaJadwalParams) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaJadwal).values(data).returning();
	return result[0];
};

interface UpdateRkaJadwalParams {
	id: string;
	data: Partial<RkaJadwalInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateRkaJadwal = async (params: UpdateRkaJadwalParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaJadwal.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(rkaJadwal.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(rkaJadwal)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteRkaJadwalParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteRkaJadwal = async (params: DeleteRkaJadwalParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaJadwal.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(rkaJadwal.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(rkaJadwal).where(whereClause).returning();
	return result[0];
};

export interface FindRkaJadwalStatusByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaJadwalStatusById = async (params: FindRkaJadwalStatusByIdParams) => {
	const { id, client = db } = params;
	const result = await client
		.select({ status: rkaJadwal.status, waktuSelesai: rkaJadwal.waktuSelesai })
		.from(rkaJadwal)
		.where(eq(rkaJadwal.id, id))
		.limit(1);
	return result[0];
};

interface FindFirstRkaJadwalParams {
	query?: { status?: number; isSipd?: number; tahun?: number };
	client?: typeof db | DbTransaction;
}

export const findFirstRkaJadwal = async (params: FindFirstRkaJadwalParams) => {
	const { client = db, query } = params;
	const conditions = [];

	if (query?.status !== undefined) conditions.push(eq(rkaJadwal.status, query.status));
	if (query?.isSipd !== undefined) conditions.push(eq(rkaJadwal.isSipd, query.isSipd));
	if (query?.tahun !== undefined) conditions.push(eq(rkaJadwal.tahun, query.tahun));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client.query.rkaJadwal.findFirst({
		where: whereClause,
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};
