import { and, asc, desc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	LayananPublikInsert,
	LayananPublikQueryFilter,
	LayananPublikRow,
	LayananPublikUpdateData
} from './layanan-publik.model';
import { layananPublik } from './layanan-publik.schema';

export type FindManyLayananPublikOptions = LayananPublikQueryFilter;

const buildLayananPublikConditions = (options?: LayananPublikQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (options?.status !== undefined) {
		conditions.push(eq(layananPublik.status, options.status));
	}

	if (options?.search) {
		conditions.push(
			or(
				ilike(layananPublik.nama, `%${options.search}%`),
				ilike(layananPublik.deskripsi, `%${options.search}%`)
			)!
		);
	}

	return conditions;
};

export const findManyLayananPublik = async (params: {
	options?: LayananPublikQueryFilter;
	client?: typeof db | DbTransaction;
}): Promise<LayananPublikRow[]> => {
	const { options, client = db } = params;
	const conditions = buildLayananPublikConditions(options);
	const limit = options?.limit ?? 10;
	const page = options?.page ?? 1;
	const offset = (page - 1) * limit;

	return await client
		.select()
		.from(layananPublik)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(layananPublik.urutan), desc(layananPublik.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countLayananPublik = async (params: {
	options?: LayananPublikQueryFilter;
	client?: typeof db | DbTransaction;
}): Promise<number> => {
	const { options, client = db } = params;
	const conditions = buildLayananPublikConditions(options);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(layananPublik)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findLayananPublikById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}): Promise<LayananPublikRow | undefined> => {
	const { id, client = db } = params;
	const [result] = await client
		.select()
		.from(layananPublik)
		.where(eq(layananPublik.id, id))
		.limit(1);
	return result;
};

export const insertLayananPublik = async (params: {
	data: LayananPublikInsert;
	client?: typeof db | DbTransaction;
}): Promise<LayananPublikRow> => {
	const { data, client = db } = params;
	const [result] = await client.insert(layananPublik).values(data).returning();
	return result;
};

export const updateLayananPublik = async (params: {
	id: string;
	data: LayananPublikUpdateData;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<LayananPublikRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(layananPublik.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(layananPublik.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client.update(layananPublik).set(data).where(whereClause).returning();
	return result;
};

export const deleteLayananPublik = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(layananPublik.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(layananPublik.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.delete(layananPublik)
		.where(whereClause)
		.returning({ id: layananPublik.id });
	return result.length > 0;
};
