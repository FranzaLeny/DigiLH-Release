import { and, asc, desc, eq, exists, gte, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';

import { rkaSubGiatRinci } from '../rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import type { RkaSubGiatColumnKey, RkaSubGiatInsert } from './rka-sub-kegiatan.model';
import {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag
} from './rka-sub-kegiatan.schema';

export interface FindManyRkaSubGiatOptions {
	limit?: number;
	offset?: number;
	search?: string;
	jadwalId?: string;
	rkaGiatId?: string;
	skpdId?: string;
	subSkpdId?: string;
	rkaSkpdId?: string;
	tahun?: number;
	sort?: string | string[];
}

export interface CountRkaSubGiatOptions {
	search?: string;
	jadwalId?: string;
	rkaGiatId?: string;
	rkaSkpdId?: string;
	skpdId?: string;
	subSkpdId?: string;
	tahun?: number;
}

interface FindManyRkaSubGiatParams {
	options: FindManyRkaSubGiatOptions;
	client?: typeof db | DbTransaction;
}

export const findManyRkaSubGiat = async (params: FindManyRkaSubGiatParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		jadwalId,
		rkaGiatId,
		skpdId,
		subSkpdId,
		tahun,
		sort,
		rkaSkpdId
	} = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${rkaSubGiat.kodeSbl}, '') || ' ' || coalesce(${rkaSubGiat.namaSubGiat}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = rkaSubGiat[fieldName as RkaSubGiatColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(rkaSubGiat.createdAt));
		}
	}

	if (rkaSkpdId !== undefined) {
		conditions.push(eq(rkaSubGiat.rkaSkpdId, rkaSkpdId));
	} else if (jadwalId !== undefined) {
		conditions.push(eq(rkaSubGiat.jadwalId, jadwalId));
	} else if (rkaGiatId !== undefined) {
		conditions.push(eq(rkaSubGiat.rkaGiatId, rkaGiatId));
	} else {
		const activeJadwalConditions = [
			eq(rkaJadwal.id, rkaSubGiat.jadwalId),
			eq(rkaJadwal.status, STATUS.ACTIVE)
		];
		if (tahun !== undefined) {
			activeJadwalConditions.push(eq(rkaJadwal.tahun, tahun));
		}
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(and(...activeJadwalConditions))
			)
		);
	}

	if (skpdId !== undefined) conditions.push(eq(rkaSubGiat.skpdId, skpdId));
	if (subSkpdId !== undefined) conditions.push(eq(rkaSubGiat.subSkpdId, subSkpdId));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const rinciGiatSubquery = client
		.select({
			rkaSubGiatId: rkaSubGiatRinci.rkaSubGiatId,
			paguRincian: sql<string>`coalesce(sum(${rkaSubGiatRinci.totalHarga}), 0)`.as('pagu_rinci')
		})
		.from(rkaSubGiatRinci)
		.groupBy(rkaSubGiatRinci.rkaSubGiatId)
		.as('rg');

	return client
		.select({
			id: rkaSubGiat.id,
			kodeSubGiat: rkaSubGiat.kodeSubGiat,
			namaSubGiat: rkaSubGiat.namaSubGiat,
			pagu: rkaSubGiat.pagu,
			paguMurni: rkaSubGiat.paguMurni,

			kodeSkpd: rkaSubGiat.kodeSkpd,
			namaSkpd: rkaSubGiat.namaSkpd,
			kodeSubSkpd: rkaSubGiat.kodeSubSkpd,
			namaSubSkpd: rkaSubGiat.namaSubSkpd,

			kodeProgram: rkaSubGiat.kodeProgram,
			namaProgram: rkaSubGiat.namaProgram,

			kodeGiat: rkaSubGiat.kodeGiat,
			namaGiat: rkaSubGiat.namaGiat,

			rkaSkpdId: rkaSubGiat.rkaSkpdId,
			rkaSkpdMurniId: rkaSubGiat.rkaSkpdMurniId,
			rkaGiatId: rkaSubGiat.rkaGiatId,
			rkaGiatMurniId: rkaSubGiat.rkaGiatMurniId,
			rkaSubGiatAktifId: rkaSubGiat.rkaSubGiatAktifId,
			jadwalId: rkaSubGiat.jadwalId,
			jadwalMurniId: rkaSubGiat.jadwalMurniId,
			kunciBl: rkaSubGiat.kunciBl,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,

			paguRincian: sql<string>`coalesce(${rinciGiatSubquery.paguRincian}, '0')`
		})
		.from(rkaSubGiat)
		.leftJoin(rinciGiatSubquery, eq(rkaSubGiat.id, rinciGiatSubquery.rkaSubGiatId))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountRkaSubGiatParams {
	options: CountRkaSubGiatOptions;
	client?: typeof db | DbTransaction;
}

export const countRkaSubGiat = async (params: CountRkaSubGiatParams) => {
	const { options, client = db } = params;
	const { search, jadwalId, rkaGiatId, rkaSkpdId, skpdId, subSkpdId, tahun } = options;
	const conditions = [];

	if (search) {
		const searchExpr = sql`coalesce(${rkaSubGiat.kodeSbl}, '') || ' ' || coalesce(${rkaSubGiat.namaSubGiat}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (rkaSkpdId !== undefined) {
		conditions.push(eq(rkaSubGiat.rkaSkpdId, rkaSkpdId));
	} else if (jadwalId !== undefined) {
		conditions.push(eq(rkaSubGiat.jadwalId, jadwalId));
	} else if (rkaGiatId !== undefined) {
		conditions.push(eq(rkaSubGiat.rkaGiatId, rkaGiatId));
	} else {
		const activeJadwalConditions = [
			eq(rkaJadwal.id, rkaSubGiat.jadwalId),
			eq(rkaJadwal.status, STATUS.ACTIVE)
		];
		if (tahun !== undefined) {
			activeJadwalConditions.push(eq(rkaJadwal.tahun, tahun));
		}
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(and(...activeJadwalConditions))
			)
		);
	}

	if (skpdId !== undefined) conditions.push(eq(rkaSubGiat.skpdId, skpdId));
	if (subSkpdId !== undefined) conditions.push(eq(rkaSubGiat.subSkpdId, subSkpdId));

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(rkaSubGiat)
		.where(whereClause);

	return Number(result[0].count);
};

export interface FindRkaSubGiatByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
	withRelations?: boolean;
}

export const findRkaSubGiatById = async (params: FindRkaSubGiatByIdParams) => {
	const { id, client = db, withRelations = true } = params;

	return await client.query.rkaSubGiat.findFirst({
		where: eq(rkaSubGiat.id, id),
		with: withRelations
			? {
					createdByUser: { columns: { username: true, name: true } },
					updatedByUser: { columns: { username: true, name: true } },
					rkaJadwal: {
						columns: {
							id: true,
							tahun: true,
							isPerubahan: true,
							isSipd: true,
							namaSubTahap: true,
							namaTahap: true,
							waktuMulai: true,
							waktuSelesai: true,
							sipdJadwalPenatausahaanId: true,
							sipdJadwalPenatausahaan: true,
							status: true
						}
					},
					rkaJadwalMurni: {
						columns: {
							id: true,
							tahun: true,
							isPerubahan: true,
							isSipd: true,
							namaSubTahap: true,
							namaTahap: true,
							waktuMulai: true,
							waktuSelesai: true,
							sipdJadwalPenatausahaanId: true,
							sipdJadwalPenatausahaan: true,
							status: true
						}
					},
					rkaGiat: true,
					rkaGiatMurni: true,
					rkaSubGiatMurni: true,
					rkaSubGiatDana: true,
					rkaSubGiatLabel: true,
					rkaSubGiatLokasi: true,
					rkaSubGiatOutput: true,
					rkaSubGiatTag: true
				}
			: undefined
	});
};

interface InsertRkaSubGiatParams {
	data: RkaSubGiatInsert;
	client?: typeof db | DbTransaction;
}

export const insertRkaSubGiat = async (params: InsertRkaSubGiatParams) => {
	const { data, client = db } = params;
	const result = await client.insert(rkaSubGiat).values(data).returning();
	return result[0];
};

interface UpdateRkaSubGiatParams {
	id: string;
	data: Partial<RkaSubGiatInsert>;
	client?: typeof db | DbTransaction;
	query?: { isRkaSubGiatRinciOpen?: boolean; isRkaSubGiatOpen?: boolean; isJadwalOpen?: boolean };
}

export const updateRkaSubGiat = async (params: UpdateRkaSubGiatParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(rkaSubGiat.id, id)];

	if (query?.isRkaSubGiatRinciOpen) conditions.push(eq(rkaSubGiat.kunciBlRinci, 0));
	if (query?.isRkaSubGiatOpen) conditions.push(eq(rkaSubGiat.kunciBl, 0));

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaSubGiat.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}

	const result = await client
		.update(rkaSubGiat)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

interface DeleteRkaSubGiatParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { isJadwalOpen?: boolean; isRkaSubGiatOpen?: boolean };
}

export const deleteRkaSubGiat = async (params: DeleteRkaSubGiatParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(rkaSubGiat.id, id)];

	if (query?.isRkaSubGiatOpen) {
		conditions.push(eq(rkaSubGiat.kunciBl, 0));
	}

	if (query?.isJadwalOpen) {
		const now = new Date();
		conditions.push(eq(rkaSubGiat.kunciBl, 0));
		conditions.push(
			exists(
				client
					.select({ one: sql`1` })
					.from(rkaJadwal)
					.where(
						and(
							eq(rkaJadwal.id, rkaSubGiat.jadwalId),
							eq(rkaJadwal.status, STATUS.ACTIVE),
							gte(rkaJadwal.waktuSelesai, now)
						)
					)
			)
		);
	}
	const result = await client
		.delete(rkaSubGiat)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export interface FindRkaSubGiatJadwalStatusParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findRkaSubGiatJadwalStatus = async (params: FindRkaSubGiatJadwalStatusParams) => {
	const { id, client = db } = params;
	const result = await client
		.select({
			id: rkaSubGiat.id,
			rkaSubGiatAktifId: rkaSubGiat.rkaSubGiatAktifId,
			kunciBlRinci: rkaSubGiat.kunciBlRinci,
			kunciBl: rkaSubGiat.kunciBl,
			statusJadwal: rkaJadwal.status,
			waktuSelesai: rkaJadwal.waktuSelesai,
			tahun: rkaJadwal.tahun,
			isPerubahan: rkaJadwal.isPerubahan
		})
		.from(rkaSubGiat)
		.innerJoin(rkaJadwal, eq(rkaJadwal.id, rkaSubGiat.jadwalId))
		.where(eq(rkaSubGiat.id, id))
		.limit(1);

	return result[0];
};

interface UpdateRkaSubGiatByJadwalIdParams {
	jadwalId: string;
	data: Partial<RkaSubGiatInsert>;
	client?: typeof db | DbTransaction;
}

export const updateRkaSubGiatByJadwalId = async (params: UpdateRkaSubGiatByJadwalIdParams) => {
	const { jadwalId, data, client = db } = params;
	return await client
		.update(rkaSubGiat)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(rkaSubGiat.jadwalId, jadwalId))
		.returning();
};

export const insertRkaSubGiatDanaBatch = async (
	data: (typeof rkaSubGiatDana.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaSubGiatDana).values(data).returning();
};

export const deleteRkaSubGiatDanaBySubGiatId = async (
	rkaSubGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client
		.delete(rkaSubGiatDana)
		.where(eq(rkaSubGiatDana.rkaSubGiatId, rkaSubGiatId))
		.returning();
};

export const insertRkaSubGiatLabelBatch = async (
	data: (typeof rkaSubGiatLabel.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaSubGiatLabel).values(data).returning();
};

export const deleteRkaSubGiatLabelBySubGiatId = async (
	rkaSubGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client
		.delete(rkaSubGiatLabel)
		.where(eq(rkaSubGiatLabel.rkaSubGiatId, rkaSubGiatId))
		.returning();
};

export const insertRkaSubGiatLokasiBatch = async (
	data: (typeof rkaSubGiatLokasi.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaSubGiatLokasi).values(data).returning();
};

export const deleteRkaSubGiatLokasiBySubGiatId = async (
	rkaSubGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client
		.delete(rkaSubGiatLokasi)
		.where(eq(rkaSubGiatLokasi.rkaSubGiatId, rkaSubGiatId))
		.returning();
};

export const insertRkaSubGiatOutputBatch = async (
	data: (typeof rkaSubGiatOutput.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaSubGiatOutput).values(data).returning();
};

export const deleteRkaSubGiatOutputBySubGiatId = async (
	rkaSubGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client
		.delete(rkaSubGiatOutput)
		.where(eq(rkaSubGiatOutput.rkaSubGiatId, rkaSubGiatId))
		.returning();
};

export const insertRkaSubGiatTagBatch = async (
	data: (typeof rkaSubGiatTag.$inferInsert)[],
	client: DbTransaction | typeof db = db
) => {
	if (data.length === 0) return [];
	return client.insert(rkaSubGiatTag).values(data).returning();
};

export const deleteRkaSubGiatTagBySubGiatId = async (
	rkaSubGiatId: string,
	client: DbTransaction | typeof db = db
) => {
	return client
		.delete(rkaSubGiatTag)
		.where(eq(rkaSubGiatTag.rkaSubGiatId, rkaSubGiatId))
		.returning();
};
