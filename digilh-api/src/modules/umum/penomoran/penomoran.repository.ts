import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';

import type { PenomoranColumnKey, PenomoranInsert, PenomoranKategori } from './penomoran.model';
import { jenisNaskah, penomoran } from './penomoran.schema';

export interface FindManyPenomoranOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	tahun?: number;
	sort?: string | string[];
	skpdId?: string | string[];
	jenisNaskahId?: string | string[];
	kategori?: PenomoranKategori | PenomoranKategori[];
}

export interface CountPenomoranOptions {
	search?: string;
	status?: number | number[];
	tahun?: number;
	skpdId?: string | string[];
	jenisNaskahId?: string | string[];
	kategori?: PenomoranKategori | PenomoranKategori[];
}

interface FindManyPenomoranParams {
	options: FindManyPenomoranOptions;
	client?: typeof db | DbTransaction;
}

const buildPenomoranFilterConditions = (options?: CountPenomoranOptions) => {
	const { search, status, tahun, skpdId, jenisNaskahId, kategori } = options || {};
	const conditions: SQL[] = [];

	if (search) {
		conditions.push(sql`(coalesce(${penomoran.nama}, '')) ILIKE ${`%${search}%`}`);
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(penomoran.status, status));
		} else {
			conditions.push(eq(penomoran.status, status));
		}
	}

	if (tahun !== undefined) {
		conditions.push(eq(penomoran.tahun, tahun));
	}

	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(penomoran.skpdId, skpdId));
		} else {
			conditions.push(eq(penomoran.skpdId, skpdId));
		}
	}

	if (jenisNaskahId !== undefined) {
		if (Array.isArray(jenisNaskahId)) {
			conditions.push(inArray(penomoran.jenisNaskahId, jenisNaskahId));
		} else {
			conditions.push(eq(penomoran.jenisNaskahId, jenisNaskahId));
		}
	}

	if (kategori !== undefined) {
		if (Array.isArray(kategori)) {
			conditions.push(inArray(penomoran.kategori, kategori));
		} else {
			conditions.push(eq(penomoran.kategori, kategori));
		}
	}

	return conditions;
};

export const findManyPenomoran = async (params: FindManyPenomoranParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const conditions = buildPenomoranFilterConditions(options);
	const orderBy: SQL[] = [];
	const searchExpr = sql`(coalesce(${penomoran.nama}, ''))`;

	if (search) {
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = penomoran[fieldName as PenomoranColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(penomoran.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: penomoran.id,
			status: penomoran.status,
			nama: penomoran.nama,
			updatedBy: penomoran.updatedBy,
			deskripsi: penomoran.deskripsi,
			jenisNaskahId: penomoran.jenisNaskahId,
			kategori: penomoran.kategori,
			nomorUrut: penomoran.nomorUrut,
			tahun: penomoran.tahun,
			tanggalTerakhir: penomoran.tanggalTerakhir,
			keterangan: penomoran.keterangan,
			skpdId: penomoran.skpdId,
			kode: penomoran.kode,
			template: penomoran.template,
			kodeSkpd: penomoran.kodeSkpd,
			kodeJenisNaskah: jenisNaskah.kode,
			jenisNaskah: {
				id: jenisNaskah.id,
				nama: jenisNaskah.nama,
				kode: jenisNaskah.kode,
				isTerpusat: jenisNaskah.isTerpusat,
				status: jenisNaskah.status
			}
		})
		.from(penomoran)
		.where(whereClause)
		.limit(limit)
		.innerJoin(jenisNaskah, eq(penomoran.jenisNaskahId, jenisNaskah.id))
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindPenomoranByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findPenomoranById = async (params: FindPenomoranByIdParams) => {
	const { id, client = db } = params;
	return client.query.penomoran.findFirst({
		where: eq(penomoran.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			jenisNaskah: { columns: { id: true, nama: true, kode: true, isTerpusat: true, status: true } },
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				},
				with: {
					skpd: {
						columns: {
							id: true,
							kode: true,
							nama: true,
							createdBy: true,
							status: true,
							skpdId: true,
							singkatan: true,
							isDefault: true
						}
					}
				}
			}
		}
	});
};

export const findPenomoranByIdForUpdate = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	const result = await client.select().from(penomoran).where(eq(penomoran.id, id)).for('update');
	return result[0];
};

export const findActivePenomoranByTahun = async (params: {
	tahun: number;
	skpdId?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { tahun, skpdId, client = db } = params;
	const conditions = [eq(penomoran.tahun, tahun), eq(penomoran.status, STATUS.ACTIVE)];
	if (skpdId) {
		conditions.push(eq(penomoran.skpdId, skpdId));
	}
	return client
		.select()
		.from(penomoran)
		.where(and(...conditions));
};

interface CountPenomoranParams {
	options?: CountPenomoranOptions;
	client?: typeof db | DbTransaction;
}

export const countPenomoran = async (params: CountPenomoranParams) => {
	const { options, client = db } = params;
	const conditions = buildPenomoranFilterConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(penomoran)
		.where(whereClause);

	return Number(result[0].count);
};

interface InsertPenomoranParams {
	data: PenomoranInsert;
	client?: typeof db | DbTransaction;
}

export const insertPenomoran = async (params: InsertPenomoranParams) => {
	const { data, client = db } = params;
	const result = await client.insert(penomoran).values(data).returning();
	return result[0];
};

export const insertManyPenomoran = async (params: {
	data: PenomoranInsert[];
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	if (data.length === 0) return [];
	return client.insert(penomoran).values(data).onConflictDoNothing().returning();
};

interface UpdatePenomoranParams {
	id: string;
	data: Partial<PenomoranInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number }; eq?: { status?: number } };
}

export const updatePenomoran = async (params: UpdatePenomoranParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(penomoran.id, id)];

	if (query?.eq?.status !== undefined) {
		conditions.push(eq(penomoran.status, query.eq.status));
	} else if (query?.lt?.status !== undefined) {
		conditions.push(lt(penomoran.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(penomoran)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface IncrementPenomoranNomorUrutParams {
	id: string;
	tanggal: string;
	client?: typeof db | DbTransaction;
}

export const incrementPenomoranNomorUrut = async (params: IncrementPenomoranNomorUrutParams) => {
	const { id, tanggal, client = db } = params;
	const result = await client
		.update(penomoran)
		.set({
			nomorUrut: sql`${penomoran.nomorUrut} + 1`,
			tanggalTerakhir: tanggal,
			updatedAt: new Date()
		})
		.where(eq(penomoran.id, id))
		.returning();
	return result[0];
};

interface DecrementPenomoranNomorUrutParams {
	id: string;
	tanggalTerakhir?: string | null;
	client?: typeof db | DbTransaction;
}

export const decrementPenomoranNomorUrut = async (params: DecrementPenomoranNomorUrutParams) => {
	const { id, tanggalTerakhir, client = db } = params;
	const result = await client
		.update(penomoran)
		.set({
			nomorUrut: sql`${penomoran.nomorUrut} - 1`,
			tanggalTerakhir: tanggalTerakhir,
			updatedAt: new Date()
		})
		.where(eq(penomoran.id, id))
		.returning();
	return result[0];
};

interface DeletePenomoranParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deletePenomoran = async (params: DeletePenomoranParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(penomoran.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(penomoran.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(penomoran).where(whereClause).returning();
	return result[0];
};
