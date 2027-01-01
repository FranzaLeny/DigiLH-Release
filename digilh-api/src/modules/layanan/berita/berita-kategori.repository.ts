import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	KategoriBeritaColumnKey,
	KategoriBeritaInsert,
	KategoriBeritaList,
	KategoriBeritaRow
} from './berita.model';
import { kategoriBerita } from './berita.schema';

export interface FindManyKategoriBeritaOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	sort?: string | string[];
}

interface FindManyKategoriBeritaParams {
	options: FindManyKategoriBeritaOptions;
	client?: typeof db | DbTransaction;
}

export const findManyKategoriBerita = async (params: FindManyKategoriBeritaParams) => {
	const { options, client = db } = params;
	const { limit = 50, offset = 0, search, status, sort } = options;
	const conditions = [];
	const orderBy: SQL[] = [];

	if (search) {
		conditions.push(sql`${kategoriBerita.nama} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${kategoriBerita.nama}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = kategoriBerita[fieldName as KategoriBeritaColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}

		if (orderBy.length === 0) {
			orderBy.push(asc(kategoriBerita.urutan), asc(kategoriBerita.nama));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(kategoriBerita.status, status));
		} else {
			conditions.push(eq(kategoriBerita.status, status));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({
			id: kategoriBerita.id,
			nama: kategoriBerita.nama,
			slug: kategoriBerita.slug,
			deskripsi: kategoriBerita.deskripsi,
			urutan: kategoriBerita.urutan,
			status: kategoriBerita.status,
			createdAt: kategoriBerita.createdAt,
			updatedAt: kategoriBerita.updatedAt
		})
		.from(kategoriBerita)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);

	return result as KategoriBeritaList[];
};

export interface CountKategoriBeritaOptions {
	search?: string;
	status?: number | number[];
}

export const countKategoriBerita = async (params: {
	options?: CountKategoriBeritaOptions;
	client?: typeof db | DbTransaction;
}): Promise<number> => {
	const { options, client = db } = params;
	const conditions = [];

	if (options?.search) {
		conditions.push(sql`${kategoriBerita.nama} ILIKE ${`%${options.search}%`}`);
	}

	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(kategoriBerita.status, options.status));
		} else {
			conditions.push(eq(kategoriBerita.status, options.status));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(kategoriBerita)
		.where(whereClause);

	return res[0]?.count ?? 0;
};

interface FindKategoriBeritaByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findKategoriBeritaById = async (params: FindKategoriBeritaByIdParams) => {
	const { id, client = db } = params;
	const result = await client.query.kategoriBerita.findFirst({ where: eq(kategoriBerita.id, id) });
	return result as KategoriBeritaRow | undefined;
};

interface InsertKategoriBeritaParams {
	data: KategoriBeritaInsert;
	client?: typeof db | DbTransaction;
}

export const insertKategoriBerita = async (params: InsertKategoriBeritaParams) => {
	const { data, client = db } = params;
	const result = await client.insert(kategoriBerita).values(data).returning();
	return result[0];
};

interface UpdateKategoriBeritaParams {
	id: string;
	data: Partial<KategoriBeritaInsert>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}

export const updateKategoriBerita = async (params: UpdateKategoriBeritaParams) => {
	const { id, data, client = db, query } = params;
	const conditions: SQL[] = [eq(kategoriBerita.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kategoriBerita.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.update(kategoriBerita).set(data).where(whereClause).returning();
	return result[0];
};

interface DeleteKategoriBeritaParams {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}

export const deleteKategoriBerita = async (params: DeleteKategoriBeritaParams) => {
	const { id, client = db, query } = params;
	const conditions: SQL[] = [eq(kategoriBerita.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kategoriBerita.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.delete(kategoriBerita)
		.where(whereClause)
		.returning({ id: kategoriBerita.id });
	return result.length > 0;
};
