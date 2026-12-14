import { and, desc, eq, gte, inArray, lt, lte, sql } from 'drizzle-orm';

import { type DbTransaction, db } from '@core/lib/db';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';

import type { PresensiAbsenInsert, PresensiAbsenRow } from './presensi.model';
import { presensiAbsen } from './presensi.schema';

type FilterAbsenDate = { tanggalMulai: string; tanggalSelesai: string } | { tanggal: string };

export interface FindManyAbsenOptions {
	skpdId?: string;
	pegawaiId?: string;
	nip?: string;
	filterDate?: FilterAbsenDate;
	tipe?: 'cuti' | 'sakit' | 'tugas';
	limit?: number;
	offset?: number;
}

export interface FindManyAbsenParams {
	options: FindManyAbsenOptions;
	client?: typeof db | DbTransaction;
}

export const findManyAbsen = async (params: FindManyAbsenParams): Promise<PresensiAbsenRow[]> => {
	const { options, client = db } = params;
	const { skpdId, pegawaiId, nip, filterDate, tipe, limit, offset } = options;
	const filters = [];

	if (skpdId) {
		filters.push(eq(presensiAbsen.skpdId, skpdId));
	}
	if (pegawaiId) {
		filters.push(eq(presensiAbsen.pegawaiId, pegawaiId));
	}
	if (nip) {
		filters.push(eq(pegawai.nip, nip));
	}
	if (filterDate) {
		if ('tanggal' in filterDate) {
			filters.push(eq(presensiAbsen.tanggal, filterDate.tanggal));
		} else {
			filters.push(gte(presensiAbsen.tanggal, filterDate.tanggalMulai));
			filters.push(lte(presensiAbsen.tanggal, filterDate.tanggalSelesai));
		}
	}
	if (tipe) {
		filters.push(eq(presensiAbsen.tipe, tipe));
	}

	const whereCondition = filters.length > 0 ? and(...filters) : undefined;

	const query = client
		.select({
			id: presensiAbsen.id,
			skpdId: presensiAbsen.skpdId,
			pegawaiId: presensiAbsen.pegawaiId,
			tanggal: presensiAbsen.tanggal,
			tipe: presensiAbsen.tipe,
			status: presensiAbsen.status,
			keterangan: presensiAbsen.keterangan,
			dokumenUrl: presensiAbsen.dokumenUrl,
			createdAt: presensiAbsen.createdAt,
			updatedAt: presensiAbsen.updatedAt,
			createdBy: presensiAbsen.createdBy,
			updatedBy: presensiAbsen.updatedBy,
			nama: pegawai.nama,
			nip: pegawai.nip
		})
		.from(presensiAbsen)
		.leftJoin(pegawai, eq(presensiAbsen.pegawaiId, pegawai.id))
		.where(whereCondition)
		.orderBy(desc(presensiAbsen.tanggal));

	if (typeof limit === 'number' && limit !== -1) {
		query.limit(limit || 10);
		query.offset(offset || 0);
	}

	return await query;
};

export interface CountAbsenOptions {
	skpdId?: string;
	pegawaiId?: string;
	nip?: string;
	filterDate?: FilterAbsenDate;
	tipe?: 'cuti' | 'sakit' | 'tugas';
}

export interface CountAbsenParams {
	options?: CountAbsenOptions;
	client?: typeof db | DbTransaction;
}

export const countAbsen = async (params: CountAbsenParams) => {
	const { options, client = db } = params;
	const filters = [];

	if (options?.skpdId) {
		filters.push(eq(presensiAbsen.skpdId, options.skpdId));
	}
	if (options?.pegawaiId) {
		filters.push(eq(presensiAbsen.pegawaiId, options.pegawaiId));
	}
	if (options?.nip) {
		filters.push(eq(pegawai.nip, options.nip));
	}
	if (options?.filterDate) {
		if ('tanggal' in options.filterDate) {
			filters.push(eq(presensiAbsen.tanggal, options.filterDate.tanggal));
		} else {
			filters.push(gte(presensiAbsen.tanggal, options.filterDate.tanggalMulai));
			filters.push(lte(presensiAbsen.tanggal, options.filterDate.tanggalSelesai));
		}
	}
	if (options?.tipe) {
		filters.push(eq(presensiAbsen.tipe, options.tipe));
	}

	const whereCondition = filters.length > 0 ? and(...filters) : undefined;

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(presensiAbsen)
		.leftJoin(pegawai, eq(presensiAbsen.pegawaiId, pegawai.id))
		.where(whereCondition);

	return Number(result[0].count);
};

export interface FindAbsenByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findAbsenById = async (params: FindAbsenByIdParams) => {
	const { id, client = db } = params;
	return client.query.presensiAbsen.findMany({
		where: eq(presensiAbsen.id, id),
		orderBy: (ab, { asc }) => [asc(ab.tanggal)]
	});
};

export const findDetailAbsenById = async (params: FindAbsenByIdParams) => {
	const { id, client = db } = params;
	return client.query.presensiAbsen.findMany({
		where: eq(presensiAbsen.id, id),
		with: {
			pegawai: { columns: { nip: true, nama: true } },
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		},
		orderBy: (ab, { asc }) => [asc(ab.tanggal)]
	});
};

export interface InsertManyAbsenParams {
	data: PresensiAbsenInsert[];
	onConflict?: 'do-nothing';
	client?: typeof db | DbTransaction;
}

export const insertManyAbsen = async (
	params: InsertManyAbsenParams
): Promise<PresensiAbsenRow[]> => {
	const { data, onConflict, client = db } = params;
	if (data.length === 0) return [];

	const query = client.insert(presensiAbsen).values(data);
	if (onConflict === 'do-nothing') {
		return await query.onConflictDoNothing({
			target: [presensiAbsen.pegawaiId, presensiAbsen.tanggal]
		});
	}
	return await query.returning();
};

export interface DeleteAbsenOptions {
	id?: string;
	pegawaiIds?: string[];
	tanggalMulai?: string;
	tanggalSelesai?: string;
	tanggal?: string[];
	tipe?: 'cuti' | 'sakit' | 'tugas';
}

export interface DeleteAbsenParams {
	options: DeleteAbsenOptions;
	client?: typeof db | DbTransaction;
}

export const deleteAbsen = async (params: DeleteAbsenParams): Promise<PresensiAbsenRow[]> => {
	const { options, client = db } = params;
	const { id, pegawaiIds, tanggalMulai, tanggalSelesai, tipe, tanggal } = options;
	const filters = [];

	if (id) {
		filters.push(eq(presensiAbsen.id, id));
	}
	if (pegawaiIds && pegawaiIds.length > 0) {
		filters.push(inArray(presensiAbsen.pegawaiId, pegawaiIds));
	}
	if (tanggalMulai) {
		filters.push(gte(presensiAbsen.tanggal, tanggalMulai));
	}
	if (tanggalSelesai) {
		filters.push(lte(presensiAbsen.tanggal, tanggalSelesai));
	}
	if (tipe) {
		filters.push(eq(presensiAbsen.tipe, tipe));
	}
	if (tanggal && tanggal.length > 0) {
		filters.push(inArray(presensiAbsen.tanggal, tanggal));
	}

	if (filters.length === 0) return [];

	return await client
		.delete(presensiAbsen)
		.where(and(...filters))
		.returning();
};

export interface UpdateAbsenParams {
	id: string;
	data: Partial<PresensiAbsenInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateAbsen = async (params: UpdateAbsenParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(presensiAbsen.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(presensiAbsen.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return await client.update(presensiAbsen).set(data).where(whereClause).returning();
};
