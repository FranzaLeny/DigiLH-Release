import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { DaerahColumnKey, DaerahInsert } from './daerah.model';
import { daerah } from './daerah.schema';
export interface CountDaerahOptions {
	search?: string;
	status?: number | number[];
	level?: number;
	propId?: string;
	kabKotaId?: string;
	camatId?: string;
}

export type FindManyDaerahOptions = Omit<CountDaerahOptions, 'level'> & {
	limit?: number;
	level: number;
	offset?: number;
	sort?: string | string[];
};

interface FindManyDaerahParams {
	options: FindManyDaerahOptions;
	client?: typeof db | DbTransaction;
}

export const findManyDaerah = async (params: FindManyDaerahParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		status,
		level,
		propId,
		kabKotaId,
		camatId,
		sort
	} = options;
	const orderBy: SQL[] = [];
	const conditions = [];
	const searchExpr = sql`coalesce(${daerah.namaDaerah}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = daerah[fieldName as DaerahColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(asc(daerah.namaDaerah));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(daerah.status, status));
		} else {
			conditions.push(eq(daerah.status, status));
		}
	}
	switch (level) {
		case 2:
			conditions.push(eq(daerah.level, level));
			break;
		case 3:
			if (propId !== undefined) conditions.push(eq(daerah.propId, propId));
			conditions.push(eq(daerah.level, level));
			break;
		case 4:
			if (propId !== undefined) conditions.push(eq(daerah.propId, propId));
			if (kabKotaId !== undefined) conditions.push(eq(daerah.kabKotaId, kabKotaId));
			conditions.push(eq(daerah.level, level));
			break;
		case 5:
			if (propId !== undefined) conditions.push(eq(daerah.propId, propId));
			if (kabKotaId !== undefined) conditions.push(eq(daerah.kabKotaId, kabKotaId));
			if (camatId !== undefined) conditions.push(eq(daerah.camatId, camatId));
			conditions.push(eq(daerah.level, level));
			break;
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: daerah.id,
			namaDaerah: daerah.namaDaerah,
			level: daerah.level,
			propId: daerah.propId,
			kabKotaId: daerah.kabKotaId,
			camatId: daerah.camatId,
			lurahId: daerah.lurahId,
			sipdIdProp: daerah.sipdIdProp,
			sipdIdKabKota: daerah.sipdIdKabKota,
			sipdIdCamat: daerah.sipdIdCamat,
			sipdIdLurah: daerah.sipdIdLurah,
			isDesa: daerah.isDesa,
			status: daerah.status,
			createdBy: daerah.createdBy
		})
		.from(daerah)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindDaerahByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findDaerahById = async (params: FindDaerahByIdParams) => {
	const { id, client = db } = params;
	const result = await client.query.daerah.findFirst({
		where: eq(daerah.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			provinsi: { columns: { id: true, namaDaerah: true } },
			kabKota: { columns: { id: true, namaDaerah: true } },
			kecamatan: { columns: { id: true, namaDaerah: true } },
			desaKel: { columns: { id: true, namaDaerah: true } }
		}
	});
	return result;
};

interface CountDaerahParams {
	options: CountDaerahOptions;
	client?: typeof db | DbTransaction;
}

export const countDaerah = async (params: CountDaerahParams) => {
	const { options, client = db } = params;
	const conditions = [];

	if (options?.search) {
		conditions.push(sql`coalesce(${daerah.namaDaerah}, '') ILIKE ${`%${options.search}%`}`);
	}

	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(daerah.status, options.status));
		} else {
			conditions.push(eq(daerah.status, options.status));
		}
	}
	switch (options.level) {
		case 2:
			conditions.push(eq(daerah.level, options.level));
			break;
		case 3:
			if (options.propId !== undefined) conditions.push(eq(daerah.propId, options.propId));
			conditions.push(eq(daerah.level, options.level));
			break;
		case 4:
			if (options.propId !== undefined) conditions.push(eq(daerah.propId, options.propId));
			if (options.kabKotaId !== undefined) conditions.push(eq(daerah.kabKotaId, options.kabKotaId));
			conditions.push(eq(daerah.level, options.level));
			break;
		case 5:
			if (options.propId !== undefined) conditions.push(eq(daerah.propId, options.propId));
			if (options.kabKotaId !== undefined) conditions.push(eq(daerah.kabKotaId, options.kabKotaId));
			if (options.camatId !== undefined) conditions.push(eq(daerah.camatId, options.camatId));
			conditions.push(eq(daerah.level, options.level));
			break;
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(daerah)
		.where(whereClause);
	return Number(result[0].count);
};

interface InsertDaerahParams {
	data: DaerahInsert;
	client?: typeof db | DbTransaction;
}

export const insertDaerah = async (params: InsertDaerahParams) => {
	const { data, client = db } = params;
	const result = await client.insert(daerah).values(data).returning();
	return result[0];
};

interface UpdateDaerahParams {
	id: string;
	data: Partial<DaerahInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateDaerah = async (params: UpdateDaerahParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(daerah.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(daerah.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(daerah)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteDaerahParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteDaerah = async (params: DeleteDaerahParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(daerah.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(daerah.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(daerah).where(whereClause).returning();
	return result[0];
};
