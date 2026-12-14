import { and, asc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { FaqQueryFilter, FaqRow, NewFaq } from './faq.model';
import { faq } from './faq.schema';

const buildFaqConditions = (filter?: FaqQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(faq.status, filter.status));
	}
	if (filter?.kategori) {
		conditions.push(eq(faq.kategori, filter.kategori));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(or(ilike(faq.pertanyaan, pattern), ilike(faq.jawaban, pattern))!);
	}

	return conditions;
};

export const findManyFaq = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: FaqQueryFilter;
}): Promise<FaqRow[]> => {
	const conditions = buildFaqConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(faq)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(faq.urutan), asc(faq.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countFaq = async (params?: {
	client?: typeof db | DbTransaction;
	filter?: FaqQueryFilter;
}): Promise<number> => {
	const { client = db, filter } = params || {};
	const conditions = buildFaqConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(faq)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findFaqById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<FaqRow | undefined> => {
	const rows = await client.select().from(faq).where(eq(faq.id, id)).limit(1);
	return rows[0];
};

export const insertFaq = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewFaq;
}): Promise<FaqRow> => {
	const rows = await client.insert(faq).values(data).returning();
	return rows[0];
};

export const updateFaq = async (params: {
	id: string;
	data: Partial<NewFaq>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<FaqRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(faq.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(faq.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(faq)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteFaq = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(faq.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(faq.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.delete(faq).where(whereClause).returning({ id: faq.id });
	return result.length > 0;
};
