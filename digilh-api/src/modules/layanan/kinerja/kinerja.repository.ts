import { and, asc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { KinerjaQueryFilter, KinerjaRow, NewKinerja } from './kinerja.model';
import { kinerja } from './kinerja.schema';

const buildKinerjaConditions = (filter?: KinerjaQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(kinerja.status, filter.status));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(or(ilike(kinerja.judul, pattern), ilike(kinerja.kode, pattern))!);
	}

	return conditions;
};

export const findManyKinerja = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: KinerjaQueryFilter;
}): Promise<KinerjaRow[]> => {
	const conditions = buildKinerjaConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(kinerja)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(kinerja.urutan), asc(kinerja.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countKinerja = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: KinerjaQueryFilter;
}): Promise<number> => {
	const conditions = buildKinerjaConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(kinerja)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findKinerjaById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<KinerjaRow | undefined> => {
	const rows = await client.select().from(kinerja).where(eq(kinerja.id, id)).limit(1);
	return rows[0];
};

export const findKinerjaByKode = async ({
	client = db,
	kode
}: {
	client?: typeof db | DbTransaction;
	kode: string;
}): Promise<KinerjaRow | undefined> => {
	const rows = await client.select().from(kinerja).where(eq(kinerja.kode, kode)).limit(1);
	return rows[0];
};

export const insertKinerja = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewKinerja;
}): Promise<KinerjaRow> => {
	const rows = await client.insert(kinerja).values(data).returning();
	return rows[0];
};

export const updateKinerja = async (params: {
	id: string;
	data: Partial<NewKinerja>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<KinerjaRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(kinerja.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kinerja.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(kinerja)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteKinerja = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(kinerja.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kinerja.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.delete(kinerja).where(whereClause).returning({ id: kinerja.id });
	return result.length > 0;
};
