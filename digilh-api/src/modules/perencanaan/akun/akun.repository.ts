import { and, asc, desc, eq, exists, gte, inArray, lte, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import { FILTER_AKUN_KEYS, type FilterAkunKeys, FLAG_FIELDS } from './akun.constants';
import type { AkunColumnKey, AkunInsert } from './akun.model';
import { akun, mapAkunTahun } from './akun.schema';

export type FindManyAkunOptions = {
	limit?: number;
	offset?: number;
	search?: string;
	level?: number;
	parentId?: string;
	tahun: number;
	sort?: string | string[];
	maxLevel?: number;
	minLevel?: number;
} & { [K in Exclude<FilterAkunKeys, 'setLokus'>]?: number } & { setLokus?: string };

export type CountAkunOptions = Omit<FindManyAkunOptions, 'limit' | 'offset' | 'sort'>;

export interface MapAkunTahunInput {
	tahun: number;
	akunId: string;
}

interface FindManyAkunParams {
	options: FindManyAkunOptions;
	client?: typeof db | DbTransaction;
}

export const findManyAkun = async (params: FindManyAkunParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		level,
		parentId,
		tahun,
		sort,
		minLevel,
		maxLevel,
		...filterKeys
	} = options;
	const conditions: SQL[] = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${akun.namaAkun}, '') || ' ' || coalesce(${akun.kodeAkun}, '') || ' ' || coalesce(${akun.deskripsi}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = akun[fieldName as AkunColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(akun.id));
		}
	}

	if (level !== undefined) conditions.push(eq(akun.level, level));
	if (parentId !== undefined) conditions.push(eq(akun.parentId, parentId));
	if (minLevel !== undefined) conditions.push(gte(akun.level, minLevel));
	if (maxLevel !== undefined) conditions.push(lte(akun.level, maxLevel));

	for (const field of FILTER_AKUN_KEYS) {
		const val = filterKeys[field];
		if (val !== undefined) conditions.push(eq(akun[field], val));
	}
	for (const field of FLAG_FIELDS) {
		const val = filterKeys[field];
		if (val !== undefined) conditions.push(eq(akun[field], val));
	}

	const existsClause = exists(
		client
			.select({ one: sql`1` })
			.from(mapAkunTahun)
			.where(and(eq(mapAkunTahun.akunId, akun.id), eq(mapAkunTahun.tahun, tahun)))
	);

	const whereClause = conditions.length > 0 ? and(...conditions, existsClause) : existsClause;
	const query = client
		.select({
			id: akun.id,
			sipdId: akun.sipdId,
			kodeAkun: akun.kodeAkun,
			namaAkun: akun.namaAkun,
			level: akun.level,
			setInput: akun.setInput,
			parentId: akun.parentId,
			deskripsi: akun.deskripsi
		})
		.from(akun)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);

	return query;
};

interface CountAkunParams {
	options: CountAkunOptions;
	client?: typeof db | DbTransaction;
}

export const countAkun = async (params: CountAkunParams) => {
	const { options, client = db } = params;
	const { search, level, parentId, tahun, minLevel, maxLevel, ...filterKeys } = options;
	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`coalesce(${akun.namaAkun}, '') || ' ' || coalesce(${akun.kodeAkun}, '') || ' ' || coalesce(${akun.deskripsi}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (level !== undefined) conditions.push(eq(akun.level, level));
	if (parentId !== undefined) conditions.push(eq(akun.parentId, parentId));
	if (minLevel !== undefined) conditions.push(gte(akun.level, minLevel));
	if (maxLevel !== undefined) conditions.push(lte(akun.level, maxLevel));

	for (const field of FILTER_AKUN_KEYS) {
		const val = filterKeys[field];
		if (val !== undefined) conditions.push(eq(akun[field], val));
	}
	for (const field of FLAG_FIELDS) {
		const val = filterKeys[field];
		if (val !== undefined) conditions.push(eq(akun[field], val));
	}

	const existsClause = exists(
		client
			.select({ one: sql`1` })
			.from(mapAkunTahun)
			.where(and(eq(mapAkunTahun.akunId, akun.id), eq(mapAkunTahun.tahun, tahun)))
	);

	const whereClause = conditions.length > 0 ? and(...conditions, existsClause) : existsClause;

	const result = await client.select({ count: sql<string>`count(*)` }).from(akun).where(whereClause);
	return Number(result[0].count);
};

interface FindAkunByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findAkunById = async (params: FindAkunByIdParams) => {
	const { id, client = db } = params;
	return client.query.akun.findFirst({
		where: eq(akun.id, id),
		with: {
			akun: {
				columns: {
					id: true,
					sipdId: true,
					kodeAkun: true,
					namaAkun: true,
					level: true,
					setInput: true,
					parentId: true,
					deskripsi: true
				}
			},
			items: {
				columns: {
					id: true,
					sipdId: true,
					kodeAkun: true,
					namaAkun: true,
					level: true,
					setInput: true,
					parentId: true,
					deskripsi: true
				}
			},
			tahun: true,
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface InsertAkunParams {
	data: AkunInsert;
	client?: typeof db | DbTransaction;
}

export const insertAkun = async (params: InsertAkunParams) => {
	const { data, client = db } = params;
	const result = await client.insert(akun).values(data).returning();
	return result[0];
};

interface UpdateAkunParams {
	id: string;
	data: Partial<AkunInsert>;
	client?: typeof db | DbTransaction;
}

export const updateAkun = async (params: UpdateAkunParams) => {
	const { id, data, client = db } = params;
	const result = await client
		.update(akun)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(akun.id, id))
		.returning();
	return result[0];
};

interface DeleteAkunParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const deleteAkun = async (params: DeleteAkunParams) => {
	const { id, client = db } = params;
	const result = await client.delete(akun).where(eq(akun.id, id)).returning();
	return result[0];
};

interface InsertMapAkunTahunParams {
	data: MapAkunTahunInput[];
	client?: typeof db | DbTransaction;
}

export const insertMapAkunTahun = async (params: InsertMapAkunTahunParams) => {
	const { data, client = db } = params;
	return client.insert(mapAkunTahun).values(data).returning();
};

interface DeleteMapAkunTahunByAkunIdParams {
	akunId: string;
	client?: typeof db | DbTransaction;
}

export const deleteMapAkunTahunByAkunId = async (params: DeleteMapAkunTahunByAkunIdParams) => {
	const { akunId, client = db } = params;
	return client.delete(mapAkunTahun).where(eq(mapAkunTahun.akunId, akunId)).returning();
};

export interface FindManyAkunByCodesParams {
	codes: string[];
	client?: typeof db | DbTransaction;
}

export const findManyAkunByCodes = async (params: FindManyAkunByCodesParams) => {
	const { codes, client = db } = params;

	if (codes.length === 0) return [];

	return client
		.select({ kodeAkun: akun.kodeAkun, namaAkun: akun.namaAkun, level: akun.level })
		.from(akun)
		.where(inArray(akun.kodeAkun, codes));
};
