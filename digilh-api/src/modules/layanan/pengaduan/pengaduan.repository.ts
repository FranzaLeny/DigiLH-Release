import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PengaduanColumnKey, PengaduanInsert, PengaduanList } from './pengaduan.model';
import { pengaduan } from './pengaduan.schema';

export interface FindManyPengaduanOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	sort?: string | string[];
}

export interface CountPengaduanOptions {
	search?: string;
	status?: number | number[];
}

interface FindManyPengaduanParams {
	options: FindManyPengaduanOptions;
	client?: typeof db | DbTransaction;
}

export const findManyPengaduan = async (params: FindManyPengaduanParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort } = options;
	const orderBy: SQL[] = [];
	const conditions = [];

	const searchExpr = sql`coalesce(${pengaduan.namaPelapor}, '') || ' ' || coalesce(${pengaduan.alamatPelapor}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];

		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = pengaduan[fieldName as PengaduanColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}

		if (orderBy.length === 0) {
			orderBy.push(desc(pengaduan.createdAt));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(pengaduan.status, status));
		} else {
			conditions.push(eq(pengaduan.status, status));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({
			id: pengaduan.id,
			namaPelapor: pengaduan.namaPelapor,
			teleponPelapor: pengaduan.teleponPelapor,
			status: pengaduan.status,
			createdAt: pengaduan.createdAt,
			lokasi: pengaduan.lokasi,
			waktuKejadian: pengaduan.waktuKejadian,
			tanggalKejadian: pengaduan.tanggalKejadian,
			dampak: pengaduan.dampak,
			updatedAt: pengaduan.updatedAt
		})
		.from(pengaduan)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);

	return result as PengaduanList[];
};

interface FindPengaduanByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findPengaduanById = async (params: FindPengaduanByIdParams) => {
	const { id, client = db } = params;
	const result = await client.query.pengaduan.findFirst({
		where: eq(pengaduan.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
	return result;
};

interface InsertPengaduanParams {
	data: PengaduanInsert;
	client?: typeof db | DbTransaction;
}

export const insertPengaduan = async (params: InsertPengaduanParams) => {
	const { data, client = db } = params;
	const result = await client.insert(pengaduan).values(data).returning();
	return result[0];
};

interface CountPengaduanParams {
	options?: CountPengaduanOptions;
	client?: typeof db | DbTransaction;
}

export const countPengaduan = async (params: CountPengaduanParams) => {
	const { options, client = db } = params;
	const conditions = [];

	if (options?.search) {
		conditions.push(
			sql`(coalesce(${pengaduan.namaPelapor}, '') || ' ' || coalesce(${pengaduan.alamatPelapor}, '')) ILIKE ${`%${options.search}%`}`
		);
	}

	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(pengaduan.status, options.status));
		} else {
			conditions.push(eq(pengaduan.status, options.status));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(pengaduan)
		.where(whereClause);
	return Number(result[0].count);
};

interface UpdatePengaduanParams {
	id: string;
	data: Partial<PengaduanInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updatePengaduan = async (params: UpdatePengaduanParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(pengaduan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pengaduan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(pengaduan)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeletePengaduanParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deletePengaduan = async (params: DeletePengaduanParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(pengaduan.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pengaduan.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(pengaduan).where(whereClause).returning();
	return result[0];
};
