import { and, asc, desc, eq, ilike, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	DokumenPublikDetail,
	DokumenPublikQueryFilter,
	DokumenPublikRow,
	KategoriDokumenQueryFilter,
	KategoriDokumenRow,
	NewDokumenPublik,
	NewKategoriDokumen
} from './dokumen-publik.model';
import { dokumenPublik, kategoriDokumen } from './dokumen-publik.schema';

export const findManyKategoriDokumen = async ({
	client = db,
	options
}: {
	client?: typeof db | DbTransaction;
	options?: KategoriDokumenQueryFilter;
}): Promise<KategoriDokumenRow[]> => {
	const conditions: SQL[] = [];

	if (options?.status !== undefined) {
		conditions.push(eq(kategoriDokumen.status, options.status));
	}
	if (options?.search) {
		conditions.push(ilike(kategoriDokumen.nama, `%${options.search}%`));
	}

	const limit = options?.limit ?? 10;
	const page = options?.page ?? 1;
	const offset = (page - 1) * limit;

	return client
		.select()
		.from(kategoriDokumen)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(asc(kategoriDokumen.urutan), asc(kategoriDokumen.createdAt))
		.limit(limit)
		.offset(offset);
};

export const countKategoriDokumen = async ({
	client = db,
	options
}: {
	client?: typeof db | DbTransaction;
	options?: KategoriDokumenQueryFilter;
}): Promise<number> => {
	const conditions: SQL[] = [];

	if (options?.status !== undefined) {
		conditions.push(eq(kategoriDokumen.status, options.status));
	}
	if (options?.search) {
		conditions.push(ilike(kategoriDokumen.nama, `%${options.search}%`));
	}

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(kategoriDokumen)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findKategoriDokumenById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<KategoriDokumenRow | undefined> => {
	const rows = await client
		.select()
		.from(kategoriDokumen)
		.where(eq(kategoriDokumen.id, id))
		.limit(1);
	return rows[0];
};

export const insertKategoriDokumen = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewKategoriDokumen;
}): Promise<KategoriDokumenRow> => {
	const rows = await client.insert(kategoriDokumen).values(data).returning();
	return rows[0];
};

export const updateKategoriDokumen = async ({
	client = db,
	id,
	data,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	data: Partial<NewKategoriDokumen>;
	query?: { lt?: { status?: number } };
}): Promise<KategoriDokumenRow | undefined> => {
	const conditions: SQL[] = [eq(kategoriDokumen.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kategoriDokumen.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const rows = await client
		.update(kategoriDokumen)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return rows[0];
};

export const deleteKategoriDokumen = async ({
	client = db,
	id,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	query?: { lt?: { status?: number } };
}): Promise<{ id: string } | undefined> => {
	const conditions: SQL[] = [eq(kategoriDokumen.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(kategoriDokumen.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const rows = await client
		.delete(kategoriDokumen)
		.where(whereClause)
		.returning({ id: kategoriDokumen.id });
	return rows[0];
};

const buildDokumenConditions = ({ filter }: { filter: DokumenPublikQueryFilter }): SQL[] => {
	const conditions: SQL[] = [];

	if (filter.status !== undefined) {
		conditions.push(eq(dokumenPublik.status, filter.status));
	}
	if (filter.kategoriId) {
		conditions.push(eq(dokumenPublik.kategoriId, filter.kategoriId));
	}
	if (filter.tahun) {
		conditions.push(eq(dokumenPublik.tahun, filter.tahun));
	}
	if (filter.apakahUnggulan !== undefined) {
		conditions.push(eq(dokumenPublik.apakahUnggulan, filter.apakahUnggulan));
	}
	if (filter.search) {
		const pattern = `%${filter.search}%`;
		conditions.push(
			or(
				ilike(dokumenPublik.judul, pattern),
				ilike(dokumenPublik.nomorDokumen, pattern),
				ilike(dokumenPublik.deskripsi, pattern)
			)!
		);
	}

	return conditions;
};

export const findManyDokumenPublik = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter: DokumenPublikQueryFilter;
}): Promise<DokumenPublikDetail[]> => {
	const conditions = buildDokumenConditions({ filter });
	const limit = filter.limit ?? 10;
	const page = filter.page ?? 1;
	const offset = (page - 1) * limit;

	const rows = await client
		.select({ dokumen: dokumenPublik, kategori: kategoriDokumen })
		.from(dokumenPublik)
		.leftJoin(kategoriDokumen, eq(dokumenPublik.kategoriId, kategoriDokumen.id))
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(desc(dokumenPublik.publishedAt), desc(dokumenPublik.createdAt))
		.limit(limit)
		.offset(offset);

	return rows.map((r) => ({ ...r.dokumen, kategori: r.kategori }));
};

export const countDokumenPublik = async ({
	client = db,
	filter
}: {
	client?: typeof db | DbTransaction;
	filter: DokumenPublikQueryFilter;
}): Promise<number> => {
	const conditions = buildDokumenConditions({ filter });

	const res = await client
		.select({ count: sql<number>`cast(count(*) as int)` })
		.from(dokumenPublik)
		.where(conditions.length ? and(...conditions) : undefined);

	return res[0]?.count ?? 0;
};

export const findDokumenPublikById = async ({
	client = db,
	id
}: {
	client?: typeof db | DbTransaction;
	id: string;
}): Promise<DokumenPublikDetail | undefined> => {
	const rows = await client
		.select({ dokumen: dokumenPublik, kategori: kategoriDokumen })
		.from(dokumenPublik)
		.leftJoin(kategoriDokumen, eq(dokumenPublik.kategoriId, kategoriDokumen.id))
		.where(eq(dokumenPublik.id, id))
		.limit(1);

	if (!rows[0]) return undefined;

	return { ...rows[0].dokumen, kategori: rows[0].kategori };
};

// export const findDokumenPublikBySlug = async ({
// 	client = db,
// 	slug
// }: {
// 	client?: typeof db | DbTransaction;
// 	slug: string;
// }): Promise<DokumenPublikDetail | undefined> => {
// 	const rows = await client
// 		.select({ dokumen: dokumenPublik, kategori: kategoriDokumen })
// 		.from(dokumenPublik)
// 		.leftJoin(kategoriDokumen, eq(dokumenPublik.kategoriId, kategoriDokumen.id))
// 		.where(eq(dokumenPublik.slug, slug))
// 		.limit(1);

// 	if (!rows[0]) return undefined;

// 	return { ...rows[0].dokumen, kategori: rows[0].kategori };
// };

export const insertDokumenPublik = async ({
	client = db,
	data
}: {
	client?: typeof db | DbTransaction;
	data: NewDokumenPublik;
}): Promise<DokumenPublikRow> => {
	const rows = await client.insert(dokumenPublik).values(data).returning();
	return rows[0];
};

export const updateDokumenPublik = async ({
	client = db,
	id,
	data,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	data: Partial<NewDokumenPublik>;
	query?: { eq?: { status?: number } };
}): Promise<DokumenPublikRow | undefined> => {
	const conditions: SQL[] = [eq(dokumenPublik.id, id)];

	if (query?.eq?.status !== undefined) {
		conditions.push(eq(dokumenPublik.status, query.eq.status));
	}

	const rows = await client
		.update(dokumenPublik)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return rows[0];
};

export const deleteDokumenPublik = async ({
	client = db,
	id,
	query
}: {
	client?: typeof db | DbTransaction;
	id: string;
	query?: { eq?: { status?: number } };
}): Promise<{ id: string } | undefined> => {
	const conditions: SQL[] = [eq(dokumenPublik.id, id)];

	if (query?.eq?.status !== undefined) {
		conditions.push(eq(dokumenPublik.status, query.eq.status));
	}

	const rows = await client
		.delete(dokumenPublik)
		.where(and(...conditions))
		.returning({ id: dokumenPublik.id });
	return rows[0];
};
