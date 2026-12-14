import { and, desc, eq, inArray, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';

import type { TapdAnggotaInsert, TapdInsert } from './tapd.model';
import { tapd, tapdAnggota } from './tapd.schema';

export const findManyTapd = async (params: {
	tahun?: number;
	search?: string;
	limit?: number;
	offset?: number;
	client?: typeof db | DbTransaction;
}) => {
	const { tahun, search, limit, offset, client = db } = params;
	const conditions = [];

	if (tahun !== undefined) {
		conditions.push(eq(tapd.tahun, tahun));
	}

	if (search) {
		conditions.push(sql`${tapd.nama} ILIKE ${`%${search}%`}`);
	}

	const countSubquery = client
		.select({
			tapdId: tapdAnggota.tapdId,
			totalAnggota: sql<number>`count(${tapdAnggota.id})`.mapWith(Number).as('total_anggota')
		})
		.from(tapdAnggota)
		.groupBy(tapdAnggota.tapdId)
		.as('ac');

	const queryBuilder = client
		.select({
			id: tapd.id,
			nama: tapd.nama,
			status: tapd.status,
			isDefault: tapd.isDefault,
			tahun: tapd.tahun,
			totalAnggota: sql<number>`coalesce(${countSubquery.totalAnggota}, 0)`.mapWith(Number)
		})
		.from(tapd)
		.leftJoin(countSubquery, eq(tapd.id, countSubquery.tapdId))
		.where(conditions.length > 0 ? and(...conditions) : undefined)
		.orderBy(desc(tapd.createdAt));

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export const countTapd = async (params: {
	tahun?: number;
	search?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { tahun, search, client = db } = params;
	const conditions = [];

	if (tahun !== undefined) {
		conditions.push(eq(tapd.tahun, tahun));
	}

	if (search) {
		conditions.push(sql`${tapd.nama} ILIKE ${`%${search}%`}`);
	}

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(tapd)
		.where(conditions.length > 0 ? and(...conditions) : undefined);

	return Number(result[0].count);
};

export const findTapdById = async (params: { id: string; client?: typeof db | DbTransaction }) => {
	const { id, client = db } = params;
	return client.query.tapd.findFirst({
		where: eq(tapd.id, id),
		with: { anggota: true, rkaSkpd: { with: { skpd: true, jadwal: true } } }
	});
};

export const insertTapd = async (params: {
	data: TapdInsert;
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	const result = await client.insert(tapd).values(data).returning();
	return result[0];
};

export const updateTapd = async (params: {
	id: string;
	data: Partial<TapdInsert>;
	client?: typeof db | DbTransaction;
	query?: { isDraft?: boolean };
}) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(tapd.id, id)];

	if (query?.isDraft && data.status === undefined) {
		conditions.push(eq(tapd.status, STATUS.DRAFT));
	}

	const result = await client
		.update(tapd)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const deleteTapd = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isDraft?: boolean };
}) => {
	const { id, client = db, query } = params;
	const conditions = [eq(tapd.id, id)];

	if (query?.isDraft) {
		conditions.push(eq(tapd.status, STATUS.DRAFT));
	}

	const result = await client
		.delete(tapd)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const insertTapdAnggota = async (params: {
	data: TapdAnggotaInsert[];
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	if (data.length === 0) return [];
	return client.insert(tapdAnggota).values(data).returning();
};

export const deleteTapdAnggotaByTapdId = async (params: {
	tapdId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { tapdId, client = db } = params;
	return client.delete(tapdAnggota).where(eq(tapdAnggota.tapdId, tapdId)).returning();
};

export const updateRkaSkpdTapd = async (params: {
	tapdId: string;
	jadwalIds?: string | string[];
	rkaSkpdIds?: string | string[];
	skpdIds?: string | string[];
	client?: typeof db | DbTransaction;
}) => {
	const { tapdId, jadwalIds, rkaSkpdIds, skpdIds, client = db } = params;
	const conditions = [];

	if (typeof rkaSkpdIds === 'string') {
		conditions.push(eq(rkaSkpd.id, rkaSkpdIds));
	} else if (Array.isArray(rkaSkpdIds) && rkaSkpdIds.length > 0) {
		conditions.push(inArray(rkaSkpd.id, rkaSkpdIds));
	}
	if (typeof skpdIds === 'string') {
		conditions.push(eq(rkaSkpd.skpdId, skpdIds));
	} else if (Array.isArray(skpdIds) && skpdIds.length > 0) {
		conditions.push(inArray(rkaSkpd.skpdId, skpdIds));
	}

	if (Array.isArray(jadwalIds) && jadwalIds.length > 0) {
		conditions.push(inArray(rkaSkpd.jadwalId, jadwalIds));
	} else if (typeof jadwalIds === 'string' && jadwalIds !== undefined) {
		conditions.push(eq(rkaSkpd.jadwalId, jadwalIds));
	}

	if (conditions.length === 0) return [];

	return client
		.update(rkaSkpd)
		.set({ tapdId, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
};

export const findManyTapdAnggota = async (params: {
	tapdId?: string;
	search?: string;
	limit?: number;
	offset?: number;
	client?: typeof db | DbTransaction;
}) => {
	const { tapdId, search, limit, offset, client = db } = params;
	const conditions = [];

	if (tapdId !== undefined) {
		conditions.push(eq(tapdAnggota.tapdId, tapdId));
	}

	if (search) {
		conditions.push(
			sql`(${tapdAnggota.nama} ILIKE ${`%${search}%`} OR ${tapdAnggota.nip} ILIKE ${`%${search}%`})`
		);
	}

	const queryBuilder = client
		.select()
		.from(tapdAnggota)
		.where(conditions.length > 0 ? and(...conditions) : undefined)
		.orderBy(tapdAnggota.nama);

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export const countTapdAnggota = async (params: {
	tapdId?: string;
	search?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { tapdId, search, client = db } = params;
	const conditions = [];

	if (tapdId !== undefined) {
		conditions.push(eq(tapdAnggota.tapdId, tapdId));
	}

	if (search) {
		conditions.push(
			sql`(${tapdAnggota.nama} ILIKE ${`%${search}%`} OR ${tapdAnggota.nip} ILIKE ${`%${search}%`})`
		);
	}

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(tapdAnggota)
		.where(conditions.length > 0 ? and(...conditions) : undefined);

	return Number(result[0].count);
};
