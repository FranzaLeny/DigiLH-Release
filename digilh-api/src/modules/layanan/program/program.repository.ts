import { and, asc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { NewProgram, ProgramQueryFilter, ProgramRow } from './program.model';
import { program } from './program.schema';

const buildProgramConditions = (filter?: ProgramQueryFilter): SQL[] => {
	const conditions: SQL[] = [];

	if (filter?.status !== undefined) {
		conditions.push(eq(program.status, filter.status));
	}
	if (filter?.kategori) {
		conditions.push(eq(program.kategori, filter.kategori));
	}
	if (filter?.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(
			or(
				ilike(program.judul, pattern),
				ilike(program.highlight, pattern),
				ilike(program.ringkasan, pattern)
			)!
		);
	}

	return conditions;
};

export const findManyProgram = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: ProgramQueryFilter;
}): Promise<ProgramRow[]> => {
	const conditions = buildProgramConditions(filter);
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(program)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(program.urutan), asc(program.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countProgram = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter?: ProgramQueryFilter;
}): Promise<number> => {
	const conditions = buildProgramConditions(filter);

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(program)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findProgramById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<ProgramRow | undefined> => {
	const rows = await client.select().from(program).where(eq(program.id, id)).limit(1);
	return rows[0];
};

export const findProgramBySlug = async ({
	client = db,
	slug
}: {
	client?: typeof db | DbTransaction;
	slug: string;
}): Promise<ProgramRow | undefined> => {
	const rows = await client.select().from(program).where(eq(program.slug, slug)).limit(1);
	return rows[0];
};

export const insertProgram = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewProgram;
}): Promise<ProgramRow> => {
	const rows = await client.insert(program).values(data).returning();
	return rows[0];
};

export const updateProgram = async (params: {
	id: string;
	data: Partial<NewProgram>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<ProgramRow | undefined> => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(program.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(program.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const [result] = await client
		.update(program)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

export const deleteProgram = async (params: {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}): Promise<boolean> => {
	const { id, client = db, query } = params;
	const conditions = [eq(program.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(program.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.delete(program).where(whereClause).returning({ id: program.id });
	return result.length > 0;
};
