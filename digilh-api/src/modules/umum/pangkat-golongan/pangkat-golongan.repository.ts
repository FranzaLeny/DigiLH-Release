import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PangkatGolonganColumnKey, PangkatGolonganInsert } from './pangkat-golongan.model';
import { pangkatGolongan } from './pangkat-golongan.schema';

export interface FindManyPangkatGolonganOptions {
	limit?: number;
	offset?: number;
	search?: string;
	sort?: string | string[];
	status?: number | number[];
}

export interface CountPangkatGolonganOptions {
	search?: string;
	status?: number | number[];
}

interface FindManyPangkatGolonganParams {
	options: FindManyPangkatGolonganOptions;
	client?: typeof db | DbTransaction;
}

export const findManyPangkatGolongan = async (params?: FindManyPangkatGolonganParams) => {
	const { options, client = db } = params || ({} as FindManyPangkatGolonganParams);
	const { limit, offset, search, sort, status } = options || {};
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`(coalesce(${pangkatGolongan.pangkat}, '') || ' ' || coalesce(${pangkatGolongan.golongan}, '') || ' ' || coalesce(${pangkatGolongan.ruang}, '') || ' ' || coalesce(${pangkatGolongan.keterangan}, ''))`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = pangkatGolongan[fieldName as PangkatGolonganColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(asc(pangkatGolongan.kode));
		}
	}
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(pangkatGolongan.status, status));
		} else {
			conditions.push(eq(pangkatGolongan.status, status));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	let query = client
		.select({
			kode: pangkatGolongan.kode,
			golongan: pangkatGolongan.golongan,
			status: pangkatGolongan.status,
			pangkat: pangkatGolongan.pangkat,
			ruang: pangkatGolongan.ruang,
			keterangan: pangkatGolongan.keterangan,
			createdBy: pangkatGolongan.createdBy
		})
		.from(pangkatGolongan)
		.where(whereClause)
		.orderBy(...orderBy)
		.$dynamic();
	if (limit !== undefined) {
		query = query.limit(limit);
	}

	if (offset !== undefined) {
		query = query.offset(offset);
	}

	return query;
};

interface FindPangkatGolonganByKodeParams {
	kode: string;
	client?: typeof db | DbTransaction;
}

export const findPangkatGolonganByKode = async (params: FindPangkatGolonganByKodeParams) => {
	const { kode, client = db } = params;
	const result = await client.query.pangkatGolongan.findFirst({
		where: eq(pangkatGolongan.kode, kode),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
	return result;
};

interface CountPangkatGolonganParams {
	options: CountPangkatGolonganOptions;
	client?: typeof db | DbTransaction;
}

export const countPangkatGolongan = async (params: CountPangkatGolonganParams) => {
	const { options, client = db } = params;
	const conditions = [];
	if (options?.search) {
		const searchExpr = sql`(coalesce(${pangkatGolongan.pangkat}, '') || ' ' || coalesce(${pangkatGolongan.golongan}, '') || ' ' || coalesce(${pangkatGolongan.ruang}, '') || ' ' || coalesce(${pangkatGolongan.keterangan}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${options.search}%`}`);
	}
	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(pangkatGolongan.status, options.status));
		} else {
			conditions.push(eq(pangkatGolongan.status, options.status));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(pangkatGolongan)
		.where(whereClause);
	return Number(result[0].count);
};

interface InsertPangkatGolonganParams {
	data: PangkatGolonganInsert;
	client?: typeof db | DbTransaction;
}

export const insertPangkatGolongan = async (params: InsertPangkatGolonganParams) => {
	const { data, client = db } = params;
	const result = await client.insert(pangkatGolongan).values(data).returning();
	return result[0];
};

interface UpdatePangkatGolonganParams {
	kode: string;
	data: Partial<PangkatGolonganInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updatePangkatGolongan = async (params: UpdatePangkatGolonganParams) => {
	const { kode, data, client = db, query } = params;
	const conditions = [eq(pangkatGolongan.kode, kode)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pangkatGolongan.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(pangkatGolongan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeletePangkatGolonganParams {
	kode: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deletePangkatGolongan = async (params: DeletePangkatGolonganParams) => {
	const { kode, client = db, query } = params;
	const conditions = [eq(pangkatGolongan.kode, kode)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pangkatGolongan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(pangkatGolongan).where(whereClause).returning();
	return result[0];
};
