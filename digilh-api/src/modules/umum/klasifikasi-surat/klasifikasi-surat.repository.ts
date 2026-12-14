import { and, arrayOverlaps, asc, desc, eq, inArray, lt, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	KategoriSurat,
	KlasifikasiColumnKey,
	SuratKlasifikasiInsert
} from './klasifikasi-surat.model';
import { suratKlasifikasi } from './klasifikasi-surat.schema';

export interface FindManySuratKlasifikasiOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	sort?: string | string[];
	kategori?: KategoriSurat | KategoriSurat[];
}

export interface CountSuratKlasifikasiOptions {
	search?: string;
	status?: number | number[];
	kategori?: KategoriSurat | KategoriSurat[];
}

interface FindManySuratKlasifikasiParams {
	options: FindManySuratKlasifikasiOptions;
	client?: typeof db | DbTransaction;
}

export const findManySuratKlasifikasi = async (params: FindManySuratKlasifikasiParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort, kategori } = options;
	const conditions = [];
	const orderBy: SQL[] = [];
	const searchExpr = sql`(coalesce(${suratKlasifikasi.nama}, '') || ' ' || coalesce(${suratKlasifikasi.kode}, ''))`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = suratKlasifikasi[fieldName as KlasifikasiColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(desc(suratKlasifikasi.id));
		}
	}

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(suratKlasifikasi.status, status));
		} else {
			conditions.push(eq(suratKlasifikasi.status, status));
		}
	}

	if (kategori !== undefined) {
		const kategoriList = Array.isArray(kategori) ? kategori : [kategori];
		conditions.push(arrayOverlaps(suratKlasifikasi.kategori, kategoriList));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: suratKlasifikasi.id,
			kode: suratKlasifikasi.kode,
			nama: suratKlasifikasi.nama,
			createdBy: suratKlasifikasi.createdBy,
			status: suratKlasifikasi.status,
			parentId: suratKlasifikasi.parentId,
			keterangan: suratKlasifikasi.keterangan,
			pertimbangan: suratKlasifikasi.pertimbangan,
			kategori: suratKlasifikasi.kategori
		})
		.from(suratKlasifikasi)
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountSuratKlasifikasiParams {
	options: CountSuratKlasifikasiOptions;
	client?: typeof db | DbTransaction;
}

export const countSuratKlasifikasi = async (params: CountSuratKlasifikasiParams) => {
	const { options, client = db } = params;
	const conditions = [];

	if (options?.search) {
		const searchExpr = sql`(coalesce(${suratKlasifikasi.nama}, '') || ' ' || coalesce(${suratKlasifikasi.kode}, ''))`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${options.search}%`}`);
	}

	if (options?.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(suratKlasifikasi.status, options.status));
		} else {
			conditions.push(eq(suratKlasifikasi.status, options.status));
		}
	}

	if (options?.kategori !== undefined) {
		const kategoriList = Array.isArray(options.kategori) ? options.kategori : [options.kategori];
		conditions.push(arrayOverlaps(suratKlasifikasi.kategori, kategoriList));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(suratKlasifikasi)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindSuratKlasifikasiByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findSuratKlasifikasiById = async (params: FindSuratKlasifikasiByIdParams) => {
	const { id, client = db } = params;

	return client.query.suratKlasifikasi.findFirst({
		where: eq(suratKlasifikasi.id, id),
		with: {
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			parent: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					parentId: true,
					keterangan: true,
					pertimbangan: true,
					kategori: true
				}
			}
		}
	});
};

interface InsertSuratKlasifikasiParams {
	data: SuratKlasifikasiInsert;
	client?: typeof db | DbTransaction;
}

export const insertSuratKlasifikasi = async (params: InsertSuratKlasifikasiParams) => {
	const { data, client = db } = params;
	const result = await client.insert(suratKlasifikasi).values(data).returning();
	return result[0];
};

interface UpdateSuratKlasifikasiParams {
	id: string;
	data: Partial<SuratKlasifikasiInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const updateSuratKlasifikasi = async (params: UpdateSuratKlasifikasiParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(suratKlasifikasi.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratKlasifikasi.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(suratKlasifikasi)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeleteSuratKlasifikasiParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number } };
}

export const deleteSuratKlasifikasi = async (params: DeleteSuratKlasifikasiParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(suratKlasifikasi.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(suratKlasifikasi.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client.delete(suratKlasifikasi).where(whereClause).returning();
	return result[0];
};
