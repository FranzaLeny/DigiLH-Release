import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import db, { type DbTransaction } from '@core/lib/db';

import type { SkpdColumnKey, SkpdInsert } from './skpd.model';
import { skpd } from './skpd.schema';

export interface FindManySkpdOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	isSkpd?: number;
	isSubUnit?: number;
	skpdId?: string;
	isDefault?: number;
	sort?: string | string[];
}

export type RelationSchema = 'subSkpd';

export interface CountSkpdOptions {
	search?: string;
	status?: number | number[];
	isSkpd?: number;
	skpdId?: string;
	isSubUnit?: number;
	isDefault?: number;
}

interface FindManySkpdParams {
	options: FindManySkpdOptions;
	client?: typeof db | DbTransaction;
}

export const findManySkpd = async (params: FindManySkpdParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		status,
		isSkpd,
		skpdId,
		isDefault,
		sort,
		isSubUnit
	} = options;
	const orderBy: SQL[] = [];
	const conditions = [];
	const searchExpr = sql`coalesce(${skpd.nama}, '') || ' ' || coalesce(${skpd.kode}, '')`;
	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = skpd[fieldName as SkpdColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(skpd.isDefault), desc(skpd.id));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(skpd.status, status));
		} else {
			conditions.push(eq(skpd.status, status));
		}
	}

	if (isSkpd !== undefined) conditions.push(eq(skpd.isSkpd, isSkpd));
	if (isSubUnit !== undefined) conditions.push(eq(skpd.isSubUnit, isSubUnit));
	if (skpdId !== undefined) conditions.push(eq(skpd.skpdId, skpdId));
	if (isDefault !== undefined) conditions.push(eq(skpd.isDefault, isDefault));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const parent = alias(skpd, 'parent');
	return client
		.select({
			id: skpd.id,
			kode: skpd.kode,
			nama: skpd.nama,
			skpdId: skpd.skpdId,
			singkatan: skpd.singkatan,
			status: skpd.status,
			isDefault: skpd.isDefault,
			createdBy: skpd.createdBy,
			skpd: {
				id: parent.id,
				kode: parent.kode,
				nama: parent.nama,
				createdBy: parent.createdBy,
				status: parent.status,
				skpdId: parent.skpdId,
				singkatan: parent.singkatan,
				isDefault: parent.isDefault
			}
		})
		.from(skpd)
		.leftJoin(parent, eq(skpd.skpdId, parent.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindSkpdByIdParams {
	id: string;
	relations?: RelationSchema | RelationSchema[];
	client?: typeof db | DbTransaction;
}

export const findSkpdById = async (params: FindSkpdByIdParams) => {
	const { id, relations, client = db } = params;
	const withSubSkpd = Array.isArray(relations)
		? relations.includes('subSkpd')
		: relations === 'subSkpd';

	const result = await client.query.skpd.findFirst({
		where: eq(skpd.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				}
			},
			subSkpd: withSubSkpd
				? {
						columns: {
							id: true,
							kode: true,
							nama: true,
							createdBy: true,
							status: true,
							skpdId: true,
							singkatan: true,
							isDefault: true
						}
					}
				: undefined
		}
	});
	return result;
};

interface FindDefaultSkpdParams {
	client?: typeof db | DbTransaction;
}

export const findDefaultSkpd = async (
	params?: FindDefaultSkpdParams | (typeof db | DbTransaction)
) => {
	const client =
		params && 'select' in params ? params : ((params as FindDefaultSkpdParams)?.client ?? db);
	const result = await client.query.skpd.findFirst({
		where: eq(skpd.isDefault, 1),
		with: {
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				}
			}
		}
	});
	return result;
};

interface InsertSkpdParams {
	data: SkpdInsert;
	client?: typeof db | DbTransaction;
}

export const insertSkpd = async (params: InsertSkpdParams) => {
	const { data, client = db } = params;
	const result = await client.insert(skpd).values(data).returning();
	return result[0];
};

interface CountSkpdParams {
	options?: CountSkpdOptions;
	client?: typeof db | DbTransaction;
}

export const countSkpd = async (params: CountSkpdParams) => {
	const { options, client = db } = params;
	const conditions = [];
	if (options?.search) {
		conditions.push(
			sql`(coalesce(${skpd.nama}, '') || ' ' || coalesce(${skpd.kode}, '')) ILIKE ${`%${options.search}%`}`
		);
	}
	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(skpd.status, options.status));
		} else {
			conditions.push(eq(skpd.status, options.status));
		}
	}
	if (options?.isSkpd !== undefined) conditions.push(eq(skpd.isSkpd, options.isSkpd));
	if (options?.isSubUnit !== undefined) conditions.push(eq(skpd.isSubUnit, options.isSubUnit));
	if (options?.skpdId !== undefined) conditions.push(eq(skpd.skpdId, options.skpdId));
	if (options?.isDefault !== undefined) conditions.push(eq(skpd.isDefault, options.isDefault));
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.select({ count: sql<string>`count(*)` }).from(skpd).where(whereClause);
	return Number(result[0].count);
};

interface UpdateSkpdParams {
	id: string;
	data: Partial<SkpdInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateSkpd = async (params: UpdateSkpdParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(skpd.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(skpd.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(skpd)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteSkpdParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSkpd = async (params: DeleteSkpdParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(skpd.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(skpd.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(skpd).where(whereClause).returning();
	return result[0];
};

interface UnsetSkpdDefaultParams {
	client?: typeof db | DbTransaction;
}

export const updateSkpdResetDefault = async (params: UnsetSkpdDefaultParams) => {
	const { client = db } = params;
	return client
		.update(skpd)
		.set({ isDefault: 0, updatedAt: new Date() })
		.where(eq(skpd.isDefault, 1));
};
