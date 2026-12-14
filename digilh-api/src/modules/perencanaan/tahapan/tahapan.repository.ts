import { and, asc, desc, eq, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { TahapanColumnKey, TahapanInsert } from './tahapan.model';
import { tahapan } from './tahapan.schema';

export interface FindManyTahapanOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number;
	sort?: string | string[];
}

export interface CountTahapanOptions {
	search?: string;
	status?: number;
}

interface FindManyTahapanParams {
	options: FindManyTahapanOptions;
	client?: typeof db | DbTransaction;
}

export const findManyTahapan = async (params: FindManyTahapanParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort } = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${tahapan.namaTahap}, '') || ' ' || coalesce(${tahapan.statusTahap}, '') || ' ' || coalesce(${tahapan.tipeTahap}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = tahapan[fieldName as TahapanColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(tahapan.id));
		}
	}

	if (status !== undefined) conditions.push(eq(tahapan.status, status));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: tahapan.id,
			namaTahap: tahapan.namaTahap,
			statusTahap: tahapan.statusTahap,
			tipeTahap: tahapan.tipeTahap,
			status: tahapan.status
		})
		.from(tahapan)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountTahapanParams {
	options: CountTahapanOptions;
	client?: typeof db | DbTransaction;
}

export const countTahapan = async (params: CountTahapanParams) => {
	const { options, client = db } = params;
	const { search, status } = options;
	const conditions = [];

	if (search) {
		const searchExpr = sql`coalesce(${tahapan.namaTahap}, '') || ' ' || coalesce(${tahapan.statusTahap}, '') || ' ' || coalesce(${tahapan.tipeTahap}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (status !== undefined) conditions.push(eq(tahapan.status, status));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(tahapan)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindTahapanByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findTahapanById = async (params: FindTahapanByIdParams) => {
	const { id, client = db } = params;
	return client.query.tahapan.findFirst({
		where: eq(tahapan.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface InsertTahapanParams {
	data: TahapanInsert;
	client?: typeof db | DbTransaction;
}

export const insertTahapan = async (params: InsertTahapanParams) => {
	const { data, client = db } = params;
	const result = await client.insert(tahapan).values(data).returning();
	return result[0];
};

interface UpdateTahapanParams {
	id: string;
	data: Partial<TahapanInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateTahapan = async (params: UpdateTahapanParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(tahapan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(tahapan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(tahapan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteTahapanParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteTahapan = async (params: DeleteTahapanParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(tahapan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(tahapan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(tahapan).where(whereClause).returning();
	return result[0];
};
