import { and, asc, desc, eq, exists, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { SumberDanaColumnKey, SumberDanaInsert } from './sumber-dana.model';
import { mapSumberDanaTahun, sumberDana } from './sumber-dana.schema';

export interface FindManySumberDanaOptions {
	limit?: number;
	offset?: number;
	search?: string;
	tahun?: number;
	level?: number;
	kodeDana?: string;
	status?: number;
	setInput?: number;
	setKabKota?: number;
	setProv?: number;
	sort?: string | string[];
}

export type CountSumberDanaOptions = Omit<FindManySumberDanaOptions, 'limit' | 'offset' | 'sort'>;

export interface MapSumberDanaTahunInput {
	tahun: number;
	sumberDanaId: string;
}

interface FindManySumberDanaParams {
	options: FindManySumberDanaOptions;
	client?: typeof db | DbTransaction;
}

export const findManySumberDana = async (params: FindManySumberDanaParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		tahun,
		level,
		kodeDana,
		status,
		setInput,
		setKabKota,
		setProv,
		sort
	} = options;

	const conditions: SQL[] = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${sumberDana.namaDana}, '') || ' ' || coalesce(${sumberDana.kodeDana}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = sumberDana[fieldName as SumberDanaColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(sumberDana.id));
		}
	}

	if (level !== undefined) conditions.push(eq(sumberDana.level, level));
	if (kodeDana !== undefined) conditions.push(eq(sumberDana.kodeDana, kodeDana));
	if (status !== undefined) conditions.push(eq(sumberDana.status, status));
	if (setInput !== undefined) conditions.push(eq(sumberDana.setInput, setInput));
	if (setKabKota !== undefined) conditions.push(eq(sumberDana.setKabKota, setKabKota));
	if (setProv !== undefined) conditions.push(eq(sumberDana.setProv, setProv));

	if (tahun !== undefined) {
		const existsTahun = exists(
			client
				.select({ one: sql`1` })
				.from(mapSumberDanaTahun)
				.where(
					and(eq(mapSumberDanaTahun.sumberDanaId, sumberDana.id), eq(mapSumberDanaTahun.tahun, tahun))
				)
		);
		conditions.push(existsTahun);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: sumberDana.id,
			sipdId: sumberDana.sipdId,
			namaDana: sumberDana.namaDana,
			status: sumberDana.status,
			kodeDana: sumberDana.kodeDana
		})
		.from(sumberDana)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountSumberDanaParams {
	options: CountSumberDanaOptions;
	client?: typeof db | DbTransaction;
}

export const countSumberDana = async (params: CountSumberDanaParams) => {
	const { options, client = db } = params;
	const { search, tahun, level, kodeDana, status, setInput, setKabKota, setProv } = options;

	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`coalesce(${sumberDana.namaDana}, '') || ' ' || coalesce(${sumberDana.kodeDana}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (level !== undefined) conditions.push(eq(sumberDana.level, level));
	if (kodeDana !== undefined) conditions.push(eq(sumberDana.kodeDana, kodeDana));
	if (status !== undefined) conditions.push(eq(sumberDana.status, status));
	if (setInput !== undefined) conditions.push(eq(sumberDana.setInput, setInput));
	if (setKabKota !== undefined) conditions.push(eq(sumberDana.setKabKota, setKabKota));
	if (setProv !== undefined) conditions.push(eq(sumberDana.setProv, setProv));

	if (tahun !== undefined) {
		const existsTahun = exists(
			client
				.select({ one: sql`1` })
				.from(mapSumberDanaTahun)
				.where(
					and(eq(mapSumberDanaTahun.sumberDanaId, sumberDana.id), eq(mapSumberDanaTahun.tahun, tahun))
				)
		);
		conditions.push(existsTahun);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(sumberDana)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindSumberDanaByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findSumberDanaById = async (params: FindSumberDanaByIdParams) => {
	const { id, client = db } = params;
	return client.query.sumberDana
		.findFirst({
			where: eq(sumberDana.id, id),
			with: {
				createdBy: { columns: { name: true, username: true } },
				updatedBy: { columns: { name: true, username: true } },
				tahun: { columns: { tahun: true } }
			}
		})
		.then((result) => (result ? { ...result, tahun: result.tahun.map((t) => t.tahun) } : result));
};

interface InsertSumberDanaParams {
	data: SumberDanaInsert;
	client?: typeof db | DbTransaction;
}

export const insertSumberDana = async (params: InsertSumberDanaParams) => {
	const { data, client = db } = params;
	const result = await client.insert(sumberDana).values(data).returning();
	return result[0];
};

interface UpdateSumberDanaParams {
	id: string;
	data: Partial<SumberDanaInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateSumberDana = async (params: UpdateSumberDanaParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(sumberDana.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(sumberDana.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(sumberDana)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteSumberDanaParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSumberDana = async (params: DeleteSumberDanaParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(sumberDana.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(sumberDana.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(sumberDana).where(whereClause).returning();
	return result[0];
};

interface InsertMapSumberDanaTahunParams {
	data: MapSumberDanaTahunInput[];
	client?: typeof db | DbTransaction;
}

export const insertMapSumberDanaTahun = async (params: InsertMapSumberDanaTahunParams) => {
	const { data, client = db } = params;
	return client.insert(mapSumberDanaTahun).values(data).returning();
};

interface DeleteMapSumberDanaTahunBySumberDanaIdParams {
	sumberDanaId: string;
	client?: typeof db | DbTransaction;
}

export const deleteMapSumberDanaTahunBySumberDanaId = async (
	params: DeleteMapSumberDanaTahunBySumberDanaIdParams
) => {
	const { sumberDanaId, client = db } = params;
	return client
		.delete(mapSumberDanaTahun)
		.where(eq(mapSumberDanaTahun.sumberDanaId, sumberDanaId))
		.returning();
};
