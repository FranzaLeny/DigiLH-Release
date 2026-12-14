import { and, asc, desc, eq, exists, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { StandarHargaColumnKey, StandarHargaInsert } from './standar-harga.model';
import { mapStandarHargaAkun, standarHarga } from './standar-harga.schema';

export interface FindManyStandarHargaOptions {
	limit?: number;
	offset?: number;
	search?: string;
	tahun?: number;
	kelompok?: number;
	tipeStandarHarga?: string;
	kodeKelStandarHarga?: string;
	kodeStandarHarga?: string;
	akunId?: string;
	status?: number;
	isSipd?: number;
	sort?: string | string[];
}

export type CountStandarHargaOptions = Omit<
	FindManyStandarHargaOptions,
	'limit' | 'offset' | 'sort'
>;

export interface MapStandarHargaAkunInput {
	standarHargaId: string;
	akunId: string;
}

interface FindManyStandarHargaParams {
	options: FindManyStandarHargaOptions;
	client?: typeof db | DbTransaction;
}

export const findManyStandarHarga = async (params: FindManyStandarHargaParams) => {
	const { options, client = db } = params;
	const {
		limit = 10,
		offset = 0,
		search,
		tahun,
		kelompok,
		tipeStandarHarga,
		kodeKelStandarHarga,
		kodeStandarHarga,
		akunId,
		status,
		isSipd,
		sort
	} = options;

	const conditions: SQL[] = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`coalesce(${standarHarga.namaStandarHarga}, '') || ' ' || coalesce(${standarHarga.kodeStandarHarga}, '') || ' ' || coalesce(${standarHarga.namaKelStandarHarga}, '') || ' ' || coalesce(${standarHarga.spek}, '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = standarHarga[fieldName as StandarHargaColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(standarHarga.id));
		}
	}

	if (tahun !== undefined) conditions.push(eq(standarHarga.tahun, tahun));
	if (kelompok !== undefined) conditions.push(eq(standarHarga.kelompok, kelompok));
	if (tipeStandarHarga !== undefined)
		conditions.push(eq(standarHarga.tipeStandarHarga, tipeStandarHarga));
	if (kodeKelStandarHarga !== undefined)
		conditions.push(eq(standarHarga.kodeKelStandarHarga, kodeKelStandarHarga));
	if (kodeStandarHarga !== undefined)
		conditions.push(eq(standarHarga.kodeStandarHarga, kodeStandarHarga));
	if (status !== undefined) conditions.push(eq(standarHarga.status, status));
	if (isSipd !== undefined) conditions.push(eq(standarHarga.isSipd, isSipd));

	if (akunId !== undefined) {
		const existsAkun = exists(
			client
				.select({ one: sql`1` })
				.from(mapStandarHargaAkun)
				.where(
					and(
						eq(mapStandarHargaAkun.standarHargaId, standarHarga.id),
						eq(mapStandarHargaAkun.akunId, akunId)
					)
				)
		);
		conditions.push(existsAkun);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: standarHarga.id,
			harga: standarHarga.harga,
			kelompok: standarHarga.kelompok,
			kodeStandarHarga: standarHarga.kodeStandarHarga,
			namaStandarHarga: standarHarga.namaStandarHarga,
			satuan: standarHarga.satuan,
			tipeStandarHarga: standarHarga.tipeStandarHarga,
			tahun: standarHarga.tahun,
			status: standarHarga.status,
			nilaiTkdn: standarHarga.nilaiTkdn,
			spek: standarHarga.spek
		})
		.from(standarHarga)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountStandarHargaParams {
	options: CountStandarHargaOptions;
	client?: typeof db | DbTransaction;
}

export const countStandarHarga = async (params: CountStandarHargaParams) => {
	const { options, client = db } = params;
	const {
		search,
		tahun,
		kelompok,
		tipeStandarHarga,
		kodeKelStandarHarga,
		kodeStandarHarga,
		akunId,
		status,
		isSipd
	} = options;

	const conditions: SQL[] = [];

	if (search) {
		const searchExpr = sql`coalesce(${standarHarga.namaStandarHarga}, '') || ' ' || coalesce(${standarHarga.kodeStandarHarga}, '') || ' ' || coalesce(${standarHarga.namaKelStandarHarga}, '') || ' ' || coalesce(${standarHarga.spek}, '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
	}

	if (tahun !== undefined) conditions.push(eq(standarHarga.tahun, tahun));
	if (kelompok !== undefined) conditions.push(eq(standarHarga.kelompok, kelompok));
	if (tipeStandarHarga !== undefined)
		conditions.push(eq(standarHarga.tipeStandarHarga, tipeStandarHarga));
	if (kodeKelStandarHarga !== undefined)
		conditions.push(eq(standarHarga.kodeKelStandarHarga, kodeKelStandarHarga));
	if (kodeStandarHarga !== undefined)
		conditions.push(eq(standarHarga.kodeStandarHarga, kodeStandarHarga));
	if (status !== undefined) conditions.push(eq(standarHarga.status, status));
	if (isSipd !== undefined) conditions.push(eq(standarHarga.isSipd, isSipd));

	if (akunId !== undefined) {
		const existsAkun = exists(
			client
				.select({ one: sql`1` })
				.from(mapStandarHargaAkun)
				.where(
					and(
						eq(mapStandarHargaAkun.standarHargaId, standarHarga.id),
						eq(mapStandarHargaAkun.akunId, akunId)
					)
				)
		);
		conditions.push(existsAkun);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(standarHarga)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindStandarHargaByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findStandarHargaById = async (params: FindStandarHargaByIdParams) => {
	const { id, client = db } = params;
	return client.query.standarHarga
		.findFirst({
			where: eq(standarHarga.id, id),
			with: {
				createdBy: { columns: { name: true, username: true } },
				updatedBy: { columns: { name: true, username: true } },
				akun: {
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
						}
					}
				}
			}
		})
		.then((d) => (d ? { ...d, akun: d?.akun?.map((i) => i.akun) } : d));
};

interface InsertStandarHargaParams {
	data: StandarHargaInsert;
	client?: typeof db | DbTransaction;
}

export const insertStandarHarga = async (params: InsertStandarHargaParams) => {
	const { data, client = db } = params;
	const result = await client.insert(standarHarga).values(data).returning();
	return result[0];
};

interface UpdateStandarHargaParams {
	id: string;
	data: Partial<StandarHargaInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateStandarHarga = async (params: UpdateStandarHargaParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(standarHarga.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(standarHarga.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(standarHarga)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteStandarHargaParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteStandarHarga = async (params: DeleteStandarHargaParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(standarHarga.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(standarHarga.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(standarHarga).where(whereClause).returning();
	return result[0];
};

interface InsertMapStandarHargaAkunParams {
	data: MapStandarHargaAkunInput[];
	client?: typeof db | DbTransaction;
}

export const insertMapStandarHargaAkun = async (params: InsertMapStandarHargaAkunParams) => {
	const { data, client = db } = params;
	return client.insert(mapStandarHargaAkun).values(data).returning();
};

interface DeleteMapStandarHargaAkunByStandarHargaIdParams {
	standarHargaId: string;
	client?: typeof db | DbTransaction;
}

export const deleteMapStandarHargaAkunByStandarHargaId = async (
	params: DeleteMapStandarHargaAkunByStandarHargaIdParams
) => {
	const { standarHargaId, client = db } = params;
	return client
		.delete(mapStandarHargaAkun)
		.where(eq(mapStandarHargaAkun.standarHargaId, standarHargaId))
		.returning();
};
