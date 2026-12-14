import { and, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type { PegawaiColumnKey, PegawaiInsert } from './pegawai.model';
import { pegawai } from './pegawai.schema';

export interface PegawaiQuery {
	status?: number | number[];
	skpdId?: string | string[];
	isTtd?: number;
}

export type FindManyPegawaiOptions = PegawaiQuery & {
	limit?: number;
	offset?: number;
	search?: string;
	sort?: string | string[];
};

export type CountPegawaiOptions = PegawaiQuery & { search?: string };

interface FindManyPegawaiParams {
	options: FindManyPegawaiOptions;
	client?: typeof db | DbTransaction;
}

export const findManyPegawai = async (params: FindManyPegawaiParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort, skpdId, isTtd } = options;
	const orderBy: SQL[] = [];
	const conditions = [];
	const searchExpr = sql`(coalesce(${pegawai.nama}, '') || ' ' || coalesce(${pegawai.jabatan}, ''))`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = pegawai[fieldName as PegawaiColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(pegawai.id));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(pegawai.status, status));
		} else {
			conditions.push(eq(pegawai.status, status));
		}
	}
	if (isTtd !== undefined) conditions.push(eq(pegawai.isTtd, isTtd));
	if (skpdId) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(pegawai.skpdId, skpdId));
		} else {
			conditions.push(eq(pegawai.skpdId, skpdId));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: pegawai.id,
			skpdId: pegawai.skpdId,
			status: pegawai.status,
			namaSkpd: pegawai.namaSkpd,
			nama: pegawai.nama,
			createdBy: pegawai.createdBy,
			instansi: pegawai.instansi,
			jenisPegawai: pegawai.jenisPegawai,
			jenisKelamin: pegawai.jenisKelamin,
			nip: pegawai.nip,
			jabatan: pegawai.jabatan,
			kodePangkatGolongan: pegawai.kodePangkatGolongan,
			eselon: pegawai.eselon,
			isAsn: pegawai.isAsn,
			tempatLahir: pegawai.tempatLahir,
			tanggalLahir: pegawai.tanggalLahir
		})
		.from(pegawai)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface FindPegawaiByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findPegawaiById = async (params: FindPegawaiByIdParams) => {
	const { id, client = db } = params;
	return client.query.pegawai.findFirst({
		where: eq(pegawai.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			pangkatGolongan: {
				columns: {
					kode: true,
					pangkat: true,
					golongan: true,
					ruang: true,
					createdBy: true,
					status: true,
					keterangan: true
				}
			},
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

interface FindPegawaiByNipParams {
	nip: string;
	client?: typeof db | DbTransaction;
}

export const findPegawaiByNip = async (params: FindPegawaiByNipParams) => {
	const { nip, client = db } = params;
	return client.query.pegawai.findFirst({
		where: eq(pegawai.nip, nip),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			pangkatGolongan: {
				columns: {
					kode: true,
					pangkat: true,
					golongan: true,
					ruang: true,
					createdBy: true,
					status: true,
					keterangan: true
				}
			},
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

interface CountPegawaiParams {
	options: CountPegawaiOptions;
	client?: typeof db | DbTransaction;
}

export const countPegawai = async (params: CountPegawaiParams) => {
	const { options, client = db } = params;
	const conditions = [];
	if (options?.search) {
		const searchExpr = sql`(coalesce(${pegawai.nama}, '') || ' ' || coalesce(${pegawai.jabatan}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${options.search}%`}`);
	}
	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(pegawai.status, options.status));
		} else {
			conditions.push(eq(pegawai.status, options.status));
		}
	}
	if (options?.skpdId) {
		if (Array.isArray(options.skpdId)) {
			conditions.push(inArray(pegawai.skpdId, options.skpdId));
		} else {
			conditions.push(eq(pegawai.skpdId, options.skpdId));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(pegawai)
		.where(whereClause);
	return Number(result[0].count);
};

interface InsertPegawaiParams {
	data: PegawaiInsert;
	client?: typeof db | DbTransaction;
}

export const insertPegawai = async (params: InsertPegawaiParams) => {
	const { data, client = db } = params;
	const result = await client.insert(pegawai).values(data).returning();
	return result[0];
};

interface UpdatePegawaiParams {
	id: string;
	data: Partial<PegawaiInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updatePegawai = async (params: UpdatePegawaiParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(pegawai.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pegawai.status, query.lt.status));
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(pegawai)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeletePegawaiParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deletePegawai = async (params: DeletePegawaiParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(pegawai.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(pegawai.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(pegawai).where(whereClause).returning();
	return result[0];
};
