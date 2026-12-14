import { and, asc, desc, eq, inArray, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { JenisNaskahColumnKey, JenisNaskahInsert } from './jenis-naskah.model';
import { jenisNaskah, penomoran } from './penomoran.schema';

export interface FindManyJenisNaskahOptions {
	search?: string;
	sort?: string | string[];
	limit?: number;
	offset?: number;
	status?: number | number[];
	isTerpusat?: boolean;
}

export interface CountJenisNaskahOptions {
	search?: string;
	status?: number | number[];
	isTerpusat?: boolean;
}

interface FindManyJenisNaskahParams {
	options?: FindManyJenisNaskahOptions;
	client?: typeof db | DbTransaction;
}

const buildJenisNaskahConditions = (options?: CountJenisNaskahOptions) => {
	const { search, status, isTerpusat } = options || {};
	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`(coalesce(${jenisNaskah.nama}, '') || ' ' || coalesce(${jenisNaskah.kode}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(jenisNaskah.status, status));
		} else {
			conditions.push(eq(jenisNaskah.status, status));
		}
	}

	if (isTerpusat !== undefined) {
		conditions.push(eq(jenisNaskah.isTerpusat, isTerpusat));
	}

	return conditions;
};

export const findManyJenisNaskah = async (params: FindManyJenisNaskahParams) => {
	const { options, client = db } = params;
	const { search, sort, limit = 10, offset = 0 } = options || {};
	const conditions = buildJenisNaskahConditions(options);
	const orderBy: SQL[] = [];

	if (search) {
		const searchExpr = sql`(coalesce(${jenisNaskah.nama}, '') || ' ' || coalesce(${jenisNaskah.kode}, ''))`;
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = jenisNaskah[fieldName as JenisNaskahColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(asc(jenisNaskah.nama));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	return client
		.select({
			id: jenisNaskah.id,
			nama: jenisNaskah.nama,
			kode: jenisNaskah.kode,
			isTerpusat: jenisNaskah.isTerpusat,
			deskripsi: jenisNaskah.deskripsi,
			status: jenisNaskah.status,
			updatedAt: jenisNaskah.updatedAt
		})
		.from(jenisNaskah)
		.where(whereClause)
		.orderBy(...orderBy)
		.limit(limit)
		.offset(offset);
};

interface CountJenisNaskahParams {
	options?: CountJenisNaskahOptions;
	client?: typeof db | DbTransaction;
}

export const countJenisNaskah = async (params: CountJenisNaskahParams) => {
	const { options, client = db } = params;
	const conditions = buildJenisNaskahConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(jenisNaskah)
		.where(whereClause);
	return Number(result[0].count);
};

interface FindJenisNaskahByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findJenisNaskahById = async (params: FindJenisNaskahByIdParams) => {
	const { id, client = db } = params;
	return client.query.jenisNaskah.findFirst({ where: eq(jenisNaskah.id, id) });
};

interface InsertJenisNaskahParams {
	data: JenisNaskahInsert;
	client?: typeof db | DbTransaction;
}

export const insertJenisNaskah = async (params: InsertJenisNaskahParams) => {
	const { data, client = db } = params;
	const result = await client.insert(jenisNaskah).values(data).returning();
	return result[0];
};

interface UpdateJenisNaskahParams {
	id: string;
	data: Partial<JenisNaskahInsert>;
	client?: typeof db | DbTransaction;
}

export const updateJenisNaskah = async (params: UpdateJenisNaskahParams) => {
	const { id, data, client = db } = params;
	const result = await client
		.update(jenisNaskah)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(jenisNaskah.id, id))
		.returning();
	return result[0];
};

interface DeleteJenisNaskahParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const deleteJenisNaskah = async (params: DeleteJenisNaskahParams) => {
	const { id, client = db } = params;
	const result = await client.delete(jenisNaskah).where(eq(jenisNaskah.id, id)).returning();
	return result[0];
};

export const countJenisNaskahUsage = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const penomoranCount = await client
		.select({ count: sql<string>`count(*)` })
		.from(penomoran)
		.where(eq(penomoran.jenisNaskahId, id));

	return Number(penomoranCount[0].count);
};
