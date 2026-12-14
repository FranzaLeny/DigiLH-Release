import { and, asc, desc, eq, exists, gte, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { STATUS } from '@/core/constants/status';

import type { RkaGiatColumnKey, RkaGiatInsert } from './rka-kegiatan.model';
import { rkaGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput } from './rka-kegiatan.schema';

export interface FindManyRkaGiatOptions {
	limit?: number;
	offset?: number;
	search?: string;
	jadwalId?: string;
	sort?: string | string[];
}

export interface CountRkaGiatOptions {
	search?: string;
	jadwalId?: string;
}

interface FindManyRkaGiatParams {
	options: FindManyRkaGiatOptions;
	client?: typeof db | DbTransaction;
}

export const findManyRkaGiat = async (params: FindManyRkaGiatParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, jadwalId, sort } = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${rkaGiat.kodeBl}, '') || ' ' || coalesce(${rkaGiat.sasaran}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = rkaGiat[fieldName as RkaGiatColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(rkaGiat.createdAt));
		}
	}

	if (jadwalId !== undefined) conditions.push(eq(rkaGiat.jadwalId, jadwalId));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select()
		.from(rkaGiat)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountRkaGiatParams {
	options: CountRkaGiatOptions;
	client?: typeof db | DbTransaction;
}

export const countRkaGiat = async (params: CountRkaGiatParams) => {
	const { options, client = db } = params;
	const { search, jadwalId } = options;
	const conditions = [];

	if (search) {
		const searchExpr = sql`coalesce(${rkaGiat.kodeBl}, '') || ' ' || coalesce(${rkaGiat.sasaran}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (jadwalId !== undefined) conditions.push(eq(rkaGiat.jadwalId, jadwalId));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaGiat)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindRkaGiatByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaGiatById = async (params: FindRkaGiatByIdParams) => {
	const { id, client = db } = params;

	return client.query.rkaGiat.findFirst({
		where: eq(rkaGiat.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			rkaGiatCapaian: true,
			rkaGiatHasil: true,
			rkaGiatOutput: true,
			rkaJadwal: {
				columns: {
					id: true,
					tahun: true,
					isPerubahan: true,
					namaSubTahap: true,
					namaTahap: true,
					waktuMulai: true,
					waktuSelesai: true,
					sipdJadwalPenatausahaanId: true,
					sipdJadwalPenatausahaan: true,
					status: true
				}
			}
		}
	});
};

interface InsertRkaGiatParams {
	data: RkaGiatInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaGiat = async (params: InsertRkaGiatParams) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaGiat).values(data).returning();
	return result[0];
};

interface UpdateRkaGiatParams {
	id: string;
	data: Partial<RkaGiatInsert>;
	client?: typeof db | DbTransaction;
	query?: { isOpen?: boolean };
}

export const updateRkaGiat = async (params: UpdateRkaGiatParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaGiat.id, id)];

	if (query?.isOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaGiat.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaGiat)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

interface DeleteRkaGiatParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isOpen?: boolean };
}

export const deleteRkaGiat = async (params: DeleteRkaGiatParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaGiat.id, id)];

	if (query?.isOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaGiat.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.delete(rkaGiat)
		.where(and(...conditions))
		.returning();
	return result[0];
};

interface FindRkaGiatJadwalStatusParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaGiatJadwalStatus = async (params: FindRkaGiatJadwalStatusParams) => {
	const { id, client = db } = params;
	const result = await client
		.select({ id: rkaGiat.id, statusJadwal: rkaJadwal.status, waktuSelesai: rkaJadwal.waktuSelesai })
		.from(rkaGiat)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaGiat.jadwalId))
		.where(eq(rkaGiat.id, id))
		.limit(1);

	return result[0];
};

export const insertRkaGiatCapaianBatch = async (
	data: (typeof rkaGiatCapaian.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaGiatCapaian).values(data).returning();
};

export const deleteRkaGiatCapaianByGiatId = async (
	rkaGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client.delete(rkaGiatCapaian).where(eq(rkaGiatCapaian.rkaGiatId, rkaGiatId)).returning();
};

export const insertRkaGiatHasilBatch = async (
	data: (typeof rkaGiatHasil.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaGiatHasil).values(data).returning();
};

export const deleteRkaGiatHasilByGiatId = async (
	rkaGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client.delete(rkaGiatHasil).where(eq(rkaGiatHasil.rkaGiatId, rkaGiatId)).returning();
};

export const insertRkaGiatOutputBatch = async (
	data: (typeof rkaGiatOutput.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaGiatOutput).values(data).returning();
};

export const deleteRkaGiatOutputByGiatId = async (
	rkaGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client.delete(rkaGiatOutput).where(eq(rkaGiatOutput.rkaGiatId, rkaGiatId)).returning();
};
