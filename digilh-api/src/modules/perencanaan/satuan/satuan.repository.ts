import { and, asc, desc, eq, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { SatuanColumnKey, SatuanInsert } from './satuan.model';
import { satuan } from './satuan.schema';

export interface FindManySatuanOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number;
	sort?: string | string[];
}

export interface CountSatuanOptions {
	search?: string;
	status?: number;
}

interface FindManySatuanParams {
	options: FindManySatuanOptions;
	client?: typeof db | DbTransaction;
}

export const findManySatuan = async (params: FindManySatuanParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort } = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${satuan.namaSatuan}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = satuan[fieldName as SatuanColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(satuan.id));
		}
	}

	if (status !== undefined) conditions.push(eq(satuan.status, status));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({ id: satuan.id, namaSatuan: satuan.namaSatuan, status: satuan.status })
		.from(satuan)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountSatuanParams {
	options: CountSatuanOptions;
	client?: typeof db | DbTransaction;
}

export const countSatuan = async (params: CountSatuanParams) => {
	const { options, client = db } = params;
	const { search, status } = options;
	const conditions = [];

	if (search) {
		const searchExpr = sql`coalesce(${satuan.namaSatuan}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (status !== undefined) conditions.push(eq(satuan.status, status));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(satuan)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindSatuanByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findSatuanById = async (params: FindSatuanByIdParams) => {
	const { id, client = db } = params;
	return client.query.satuan.findFirst({
		where: eq(satuan.id, id),
		with: {
			createdBy: { columns: { name: true, username: true } },
			updatedBy: { columns: { name: true, username: true } }
		}
	});
};

interface InsertSatuanParams {
	data: SatuanInsert;
	client?: typeof db | DbTransaction;
}

export const insertSatuan = async (params: InsertSatuanParams) => {
	const { data, client = db } = params;
	const result = await client.insert(satuan).values(data).returning();
	return result[0];
};

interface UpdateSatuanParams {
	id: string;
	data: Partial<SatuanInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateSatuan = async (params: UpdateSatuanParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(satuan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(satuan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(satuan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteSatuanParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSatuan = async (params: DeleteSatuanParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(satuan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(satuan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(satuan).where(whereClause).returning();
	return result[0];
};
