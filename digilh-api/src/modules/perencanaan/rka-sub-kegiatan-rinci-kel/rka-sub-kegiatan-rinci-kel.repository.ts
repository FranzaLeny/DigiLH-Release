import { and, asc, desc, eq, exists, gte, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { STATUS } from '@/core/constants/status';

import { rkaJadwal } from '../rka-jadwal/rka-jadwal.schema';
import { rkaSubGiat } from '../rka-sub-kegiatan/rka-sub-kegiatan.schema';
import type {
	RkaSubGiatRinciKelompokColumnKey,
	RkaSubGiatRinciKelompokInsert
} from './rka-sub-kegiatan-rinci-kel.model';
import { rkaSubGiatRinciKel } from './rka-sub-kegiatan-rinci-kel.schema';

export interface FindManyRkaSubGiatRinciKelompokOptions {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string | string[];
	limit?: number;
	offset?: number;
}

interface FindManyRkaSubGiatRinciKelompokParams {
	options: FindManyRkaSubGiatRinciKelompokOptions;
	client?: typeof db | DbTransaction;
}

export const findManyRkaSubGiatRinciKelompok = async (
	params: FindManyRkaSubGiatRinciKelompokParams
) => {
	const { options, client = db } = params;
	const { rkaSubGiatAktifId, search, sort, limit, offset } = options;
	const conditions = [eq(rkaSubGiatRinciKel.rkaSubGiatAktifId, rkaSubGiatAktifId)];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${rkaSubGiatRinciKel.nama}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = rkaSubGiatRinciKel[fieldName as RkaSubGiatRinciKelompokColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(rkaSubGiatRinciKel.createdAt));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const queryBuilder = client
		.select()
		.from(rkaSubGiatRinciKel)
		.where(whereClause)
		.orderBy(...orderBy);

	if (limit !== undefined) queryBuilder.limit(limit);
	if (offset !== undefined) queryBuilder.offset(offset);

	return queryBuilder;
};

export interface CountRkaSubGiatRinciKelompokOptions {
	rkaSubGiatAktifId: string;
	search?: string;
}

interface CountRkaSubGiatRinciKelompokParams {
	options: CountRkaSubGiatRinciKelompokOptions;
	client?: typeof db | DbTransaction;
}

export const countRkaSubGiatRinciKelompok = async (params: CountRkaSubGiatRinciKelompokParams) => {
	const { options, client = db } = params;
	const { rkaSubGiatAktifId, search } = options;
	const conditions = [eq(rkaSubGiatRinciKel.rkaSubGiatAktifId, rkaSubGiatAktifId)];

	if (search) {
		const searchExpr = sql`coalesce(${rkaSubGiatRinciKel.nama}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaSubGiatRinciKel)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindRkaSubGiatRinciKelompokByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatRinciKelompokById = async (
	params: FindRkaSubGiatRinciKelompokByIdParams
) => {
	const { id, client = db } = params;
	return client.query.rkaSubGiatRinciKel.findFirst({
		where: eq(rkaSubGiatRinciKel.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
};

interface InsertRkaSubGiatRinciKelompokParams {
	data: RkaSubGiatRinciKelompokInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaSubGiatRinciKelompok = async (
	params: InsertRkaSubGiatRinciKelompokParams
) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaSubGiatRinciKel).values(data).returning();
	return result[0];
};

interface UpdateRkaSubGiatRinciKelompokParams {
	id: string;
	data: Partial<RkaSubGiatRinciKelompokInsert>;
	client?: typeof db | DbTransaction;
	query?: { isOpen?: boolean };
}

export const updateRkaSubGiatRinciKelompok = async (
	params: UpdateRkaSubGiatRinciKelompokParams
) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaSubGiatRinciKel.id, id)];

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
							eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKel.rkaSubGiatAktifId),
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
		.update(rkaSubGiatRinciKel)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

interface DeleteRkaSubGiatRinciKelompokParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isOpen: boolean };
}

export const deleteRkaSubGiatRinciKelompok = async (
	params: DeleteRkaSubGiatRinciKelompokParams
) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaSubGiatRinciKel.id, id)];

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
							eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKel.rkaSubGiatAktifId),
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
		.delete(rkaSubGiatRinciKel)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export interface FindRkaRinciSubGiatJadwalStatusParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaKelompokSubGiatJadwalStatus = async (
	params: FindRkaRinciSubGiatJadwalStatusParams
) => {
	const { id, client = db } = params;

	const result = await client
		.select({
			id: rkaSubGiatRinciKel.id,
			rkaSubGiatAktifId: rkaSubGiatRinciKel.rkaSubGiatAktifId,
			rkaSubGiatId: rkaSubGiat.id,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,
			kunciBl: rkaSubGiat.kunciBl,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai
		})
		.from(rkaSubGiatRinciKel)
		.leftJoin(rkaSubGiat, eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatRinciKel.rkaSubGiatAktifId))
		.leftJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiatRinciKel.id, id))
		.orderBy(
			desc(sql`case when ${rkaJadwal.status} = ${STATUS.ACTIVE} then 1 else 0 end`),
			desc(rkaJadwal.createdAt)
		)
		.limit(1);

	return result[0];
};
