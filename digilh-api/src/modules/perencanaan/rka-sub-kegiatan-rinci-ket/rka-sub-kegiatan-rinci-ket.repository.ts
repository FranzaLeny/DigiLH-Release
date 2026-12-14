import { and, asc, desc, eq, exists, gte, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';

import { rkaJadwal } from '../rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '../rka-sub-kegiatan/rka-sub-kegiatan.schema';
import type {
	RkaSubGiatRinciKetColumnKey,
	RkaSubGiatRinciKetInsert
} from './rka-sub-kegiatan-rinci-ket.model';
import { rkaSubGiatRinciKet } from './rka-sub-kegiatan-rinci-ket.schema';

export interface FindManyRkaSubGiatRinciKetOptions {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string | string[];
	limit?: number;
	offset?: number;
}

interface FindManyRkaSubGiatRinciKetParams {
	options: FindManyRkaSubGiatRinciKetOptions;
	client?: typeof db | DbTransaction;
}

export const findManyRkaSubGiatRinciKet = async (params: FindManyRkaSubGiatRinciKetParams) => {
	const { options, client = db } = params;
	const { rkaSubGiatAktifId, search, sort, limit, offset } = options;
	const conditions = [eq(rkaSubGiatRinciKet.rkaSubGiatAktifId, rkaSubGiatAktifId)];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${rkaSubGiatRinciKet.nama}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = rkaSubGiatRinciKet[fieldName as RkaSubGiatRinciKetColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(rkaSubGiatRinciKet.createdAt));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const queryBuilder = client
		.select()
		.from(rkaSubGiatRinciKet)
		.where(whereClause)
		.orderBy(...orderBy);

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export interface CountRkaSubGiatRinciKetOptions {
	rkaSubGiatAktifId: string;
	search?: string;
}

interface CountRkaSubGiatRinciKetParams {
	options: CountRkaSubGiatRinciKetOptions;
	client?: typeof db | DbTransaction;
}

export const countRkaSubGiatRinciKet = async (params: CountRkaSubGiatRinciKetParams) => {
	const { options, client = db } = params;
	const { rkaSubGiatAktifId, search } = options;
	const conditions = [eq(rkaSubGiatRinciKet.rkaSubGiatAktifId, rkaSubGiatAktifId)];

	if (search) {
		const searchExpr = sql`coalesce(${rkaSubGiatRinciKet.nama}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaSubGiatRinciKet)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindRkaSubGiatRinciKetByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatRinciKetById = async (params: FindRkaSubGiatRinciKetByIdParams) => {
	const { id, client = db } = params;
	return client.query.rkaSubGiatRinciKet.findFirst({
		where: eq(rkaSubGiatRinciKet.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface InsertRkaSubGiatRinciKetParams {
	data: RkaSubGiatRinciKetInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaSubGiatRinciKet = async (params: InsertRkaSubGiatRinciKetParams) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaSubGiatRinciKet).values(data).returning();
	return result[0];
};

interface UpdateRkaSubGiatRinciKetParams {
	id: string;
	data: Partial<RkaSubGiatRinciKetInsert>;
	client?: typeof db | DbTransaction;
	query?: { isOpen?: boolean };
}

export const updateRkaSubGiatRinciKet = async (params: UpdateRkaSubGiatRinciKetParams) => {
	const { id, client = db, query, data } = params;
	const conditions = [eq(rkaSubGiatRinciKet.id, id)];

	if (query?.isOpen) {
		const now = new Date();

		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaSubGiat)
					.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
					.where(
						and(
							eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKet.rkaSubGiatAktifId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							eq(rkaSubGiat.kunciBl, 0),
							eq(rkaSubGiat.kunciBlRinci, 0),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaSubGiatRinciKet)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

interface DeleteRkaSubGiatRinciKetParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isOpen?: boolean };
}

export const deleteRkaSubGiatRinciKet = async (params: DeleteRkaSubGiatRinciKetParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaSubGiatRinciKet.id, id)];

	if (query?.isOpen) {
		const now = new Date();

		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaSubGiat)
					.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
					.where(
						and(
							eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKet.rkaSubGiatAktifId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							eq(rkaSubGiat.kunciBl, 0),
							eq(rkaSubGiat.kunciBlRinci, 0),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.delete(rkaSubGiatRinciKet)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export interface FindRkaRinciSubGiatJadwalStatusParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaKeteranganSubGiatJadwalStatus = async (
	params: FindRkaRinciSubGiatJadwalStatusParams
) => {
	const { id, client = db } = params;

	const result = await client
		.select({
			id: rkaSubGiatRinciKet.id,
			rkaSubGiatAktifId: rkaSubGiatRinciKet.rkaSubGiatAktifId,
			rkaSubGiatId: rkaSubGiat.id,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,
			kunciBl: rkaSubGiat.kunciBl,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai
		})
		.from(rkaSubGiatRinciKet)
		.leftJoin(rkaSubGiat, eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKet.rkaSubGiatAktifId))
		.leftJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiatRinciKet.id, id))
		.orderBy(
			desc(sql`case when ${rkaJadwal.status} = ${STATUS.ACTIVE} then 1 else 0 end`),
			desc(rkaJadwal.createdAt)
		)
		.limit(1);

	return result[0];
};
