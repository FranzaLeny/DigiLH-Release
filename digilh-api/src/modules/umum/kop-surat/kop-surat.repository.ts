import { and, asc, desc, eq, inArray, isNull, lt, ne, or, type SQL, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import db, { type DbTransaction } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';

import { skpd } from '../skpd/skpd.schema';
import type { KopSuratColumnKey, KopSuratInsert } from './kop-surat.model';
import { kopSurat } from './kop-surat.schema';

export interface FindManyKopSuratOptions {
	limit?: number;
	offset?: number;
	search?: string;
	skpdId?: string;
	jenis?: number;
	isDefault?: number;
	status?: number | number[];
	sort?: string | string[];
}

export interface CountKopSuratOptions {
	search?: string;
	skpdId?: string;
	jenis?: number;
	isDefault?: number;
	status?: number | number[];
}

interface FindManyKopSuratParams {
	options: FindManyKopSuratOptions;
	client?: typeof db | DbTransaction;
}

const targetSkpd = alias(skpd, 'target_skpd');

const buildKopSuratSkpdFilter = () =>
	or(
		isNull(kopSurat.skpdId),
		eq(kopSurat.skpdId, targetSkpd.id),
		and(ne(targetSkpd.isSkpd, 1), eq(kopSurat.skpdId, targetSkpd.skpdId))
	);

export const findManyKopSurat = async (params: FindManyKopSuratParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, skpdId, isDefault, status, sort } = options;
	const conditions: (SQL | undefined)[] = [];
	const orderBy: SQL[] = [];

	if (search) {
		conditions.push(sql`${kopSurat.nama} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${kopSurat.nama}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = kopSurat[fieldName as KopSuratColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}

		if (orderBy.length === 0) {
			orderBy.push(desc(kopSurat.isDefault), desc(kopSurat.createdAt));
		}
	}

	if (skpdId) conditions.push(buildKopSuratSkpdFilter());
	if (options.jenis) conditions.push(eq(kopSurat.jenis, options.jenis));
	if (isDefault !== undefined) conditions.push(eq(kopSurat.isDefault, isDefault));
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(kopSurat.status, status));
		} else {
			conditions.push(eq(kopSurat.status, status));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const baseSelect = client
		.select({
			id: kopSurat.id,
			nama: kopSurat.nama,
			jenis: kopSurat.jenis,
			status: kopSurat.status,
			isDefault: kopSurat.isDefault,
			updatedBy: kopSurat.updatedBy
		})
		.from(kopSurat);

	const query = skpdId ? baseSelect.leftJoin(targetSkpd, eq(targetSkpd.id, skpdId)) : baseSelect;

	return query
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountKopSuratParams {
	options: CountKopSuratOptions;
	client?: typeof db | DbTransaction;
}

export const countKopSurat = async (params: CountKopSuratParams) => {
	const { options, client = db } = params;
	const conditions: (SQL | undefined)[] = [];
	const { isDefault, status, skpdId } = options;

	if (options.search) conditions.push(sql`${kopSurat.nama} ILIKE ${`%${options.search}%`}`);
	if (skpdId) conditions.push(buildKopSuratSkpdFilter());
	if (options.jenis) conditions.push(eq(kopSurat.jenis, options.jenis));
	if (isDefault !== undefined) conditions.push(eq(kopSurat.isDefault, isDefault));
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(kopSurat.status, status));
		} else {
			conditions.push(eq(kopSurat.status, status));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const baseSelect = client.select({ count: sql<string>`count(*)` }).from(kopSurat);
	const query = skpdId ? baseSelect.leftJoin(targetSkpd, eq(targetSkpd.id, skpdId)) : baseSelect;

	const result = await query.where(whereClause);
	return Number(result[0].count);
};

interface FindKopSuratByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findKopSuratById = async (params: FindKopSuratByIdParams) => {
	const { id, client = db } = params;
	return client.query.kopSurat.findFirst({
		where: eq(kopSurat.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface FindDefaultKopSuratParams {
	skpdId?: string | null;
	client?: typeof db | DbTransaction;
}

export const findDefaultKopSurat = async (params?: FindDefaultKopSuratParams) => {
	const { skpdId, client = db } = params || {};

	const creator = alias(user, 'creator');
	const updater = alias(user, 'updater');

	const baseQuery = client
		.select({
			kopSurat: kopSurat,
			creatorName: creator.name,
			creatorUsername: creator.username,
			updaterName: updater.name,
			updaterUsername: updater.username
		})
		.from(kopSurat)
		.leftJoin(skpd, eq(skpd.id, kopSurat.skpdId))
		.leftJoin(creator, eq(kopSurat.createdBy, creator.id))
		.leftJoin(updater, eq(kopSurat.updatedBy, updater.id));

	const joinedQuery = skpdId ? baseQuery.leftJoin(targetSkpd, eq(targetSkpd.id, skpdId)) : baseQuery;

	const rows = await joinedQuery
		.where(
			and(
				eq(kopSurat.isDefault, 1),
				skpdId ? buildKopSuratSkpdFilter() : or(eq(skpd.isDefault, 1), isNull(kopSurat.skpdId))
			)
		)
		.orderBy(
			asc(sql`${kopSurat.skpdId} is null`),
			...(skpdId ? [desc(sql`${kopSurat.skpdId} = ${skpdId}`)] : [])
		)
		.limit(1);

	const row = rows[0];
	if (!row) return undefined;

	return {
		...row.kopSurat,
		createdByUser: row.creatorName ? { name: row.creatorName, username: row.creatorUsername } : null,
		updatedByUser: row.updaterName ? { name: row.updaterName, username: row.updaterUsername } : null
	};
};

interface InsertKopSuratParams {
	data: KopSuratInsert;
	client?: typeof db | DbTransaction;
}

export const insertKopSurat = async (params: InsertKopSuratParams) => {
	const { data, client = db } = params;
	const [result] = await client.insert(kopSurat).values(data).returning();
	return result;
};

interface UpdateKopSuratParams {
	id: string;
	data: Partial<KopSuratInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateKopSurat = async (params: UpdateKopSuratParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(kopSurat.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kopSurat.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const [result] = await client
		.update(kopSurat)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result;
};

interface DeleteKopSuratParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteKopSurat = async (params: DeleteKopSuratParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(kopSurat.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kopSurat.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(kopSurat).where(whereClause).returning();
	return result[0];
};

interface UnsetKopSuratDefaultParams {
	skpdId: string | null;
	client?: typeof db | DbTransaction;
	updatedBy: string;
}

export const unsetKopSuratDefault = async (params: UnsetKopSuratDefaultParams) => {
	const { skpdId, client = db, updatedBy } = params;
	const conditions = [eq(kopSurat.isDefault, 1)];
	if (skpdId !== null) {
		conditions.push(eq(kopSurat.skpdId, skpdId));
	} else {
		conditions.push(isNull(kopSurat.skpdId));
	}
	return client
		.update(kopSurat)
		.set({ isDefault: 0, updatedAt: new Date(), updatedBy: updatedBy })
		.where(and(...conditions))
		.returning();
};
