import { and, asc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	LabTitikPantauQueryFilter,
	LabTitikPantauRow,
	NewLabTitikPantau
} from './lab-titik-pantau.model';
import { labTitikPantau } from './lab-titik-pantau.schema';

const buildTitikPantauConditions = (filter?: LabTitikPantauQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(labTitikPantau.status, filter.status));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(or(ilike(labTitikPantau.nama, pattern), ilike(labTitikPantau.alamat, pattern))!);
	}

	return conditions;
};

export const findManyTitikPantau = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabTitikPantauQueryFilter;
}): Promise<LabTitikPantauRow[]> => {
	const conditions = buildTitikPantauConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(labTitikPantau)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(labTitikPantau.nama))
		.limit(limit)
		.offset(offset);
};

export const countTitikPantau = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: LabTitikPantauQueryFilter;
}): Promise<number> => {
	const conditions = buildTitikPantauConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(labTitikPantau)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findTitikPantauById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<LabTitikPantauRow | undefined> => {
	const rows = await client.select().from(labTitikPantau).where(eq(labTitikPantau.id, id)).limit(1);
	return rows[0];
};

export const insertTitikPantau = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewLabTitikPantau;
}): Promise<LabTitikPantauRow> => {
	const rows = await client.insert(labTitikPantau).values(data).returning();
	return rows[0];
};

export const updateTitikPantau = async (params: {
	id: string;
	data: Partial<NewLabTitikPantau>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<LabTitikPantauRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(labTitikPantau.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labTitikPantau.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(labTitikPantau)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteTitikPantau = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(labTitikPantau.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(labTitikPantau.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(labTitikPantau)
		.where(whereClause)
		.returning({ id: labTitikPantau.id });
	return result.length > 0;
};
