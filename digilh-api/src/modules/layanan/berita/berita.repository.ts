import { and, asc, desc, eq, lt, ne, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';

import type { BeritaColumnKey, BeritaDetail, BeritaInsert, BeritaList } from './berita.model';
import { berita, kategoriBerita } from './berita.schema';

export interface CountBeritaOptions {
	search?: string;
	tag?: string;
	status?: number;
	kategoriId?: string;
	apakahHeadline?: boolean;
}

export interface FindManyBeritaOptions extends CountBeritaOptions {
	limit?: number;
	offset?: number;
	sort?: string | string[];
}

interface FindManyBeritaParams {
	options: FindManyBeritaOptions;
	client?: typeof db | DbTransaction;
}

export const findManyBerita = async (params: FindManyBeritaParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, tag, status, kategoriId, apakahHeadline, sort } = options;
	const conditions = [];
	const orderBy: SQL[] = [];

	const searchExpr = sql`coalesce(${berita.judul}, '') || ' ' || coalesce(${berita.ringkasan}, '') || ' ' || coalesce(array_to_string(${berita.tags}, ' '), '')`;

	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];

		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = berita[fieldName as BeritaColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}

		if (orderBy.length === 0) {
			orderBy.push(desc(berita.publishedAt), desc(berita.createdAt));
		}
	}

	if (tag) {
		conditions.push(sql`${berita.tags} @> ARRAY[${tag}]::text[]`);
	}

	if (status !== undefined) {
		conditions.push(eq(berita.status, status));
	}

	if (kategoriId) {
		conditions.push(eq(berita.kategoriId, kategoriId));
	}

	if (apakahHeadline !== undefined) {
		conditions.push(eq(berita.apakahHeadline, apakahHeadline));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({
			id: berita.id,
			kategoriId: berita.kategoriId,
			judul: berita.judul,
			slug: berita.slug,
			ringkasan: berita.ringkasan,
			tags: berita.tags,
			gambarSampul: berita.gambarSampul,
			captionGambar: berita.captionGambar,
			waktuBaca: berita.waktuBaca,
			penulis: berita.penulis,
			apakahHeadline: berita.apakahHeadline,
			views: berita.views,
			status: berita.status,
			publishedAt: berita.publishedAt,
			createdAt: berita.createdAt,
			updatedAt: berita.updatedAt,
			kategori: { id: kategoriBerita.id, nama: kategoriBerita.nama, slug: kategoriBerita.slug }
		})
		.from(berita)
		.leftJoin(kategoriBerita, eq(berita.kategoriId, kategoriBerita.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);

	return result as BeritaList[];
};

interface CountBeritaParams {
	options?: CountBeritaOptions;
	client?: typeof db | DbTransaction;
}

export const countBerita = async (params: CountBeritaParams) => {
	const { options, client = db } = params;
	const conditions = [];

	if (options?.search) {
		const searchExpr = sql`coalesce(${berita.judul}, '') || ' ' || coalesce(${berita.ringkasan}, '') || ' ' || coalesce(array_to_string(${berita.tags}, ' '), '')`;
		conditions.push(sql`${searchExpr} ILIKE ${`%${options.search}%`}`);
	}

	if (options?.tag) {
		conditions.push(sql`${berita.tags} @> ARRAY[${options.tag}]::text[]`);
	}

	if (options?.status !== undefined) {
		conditions.push(eq(berita.status, options.status));
	}

	if (options?.kategoriId) {
		conditions.push(eq(berita.kategoriId, options.kategoriId));
	}

	if (options?.apakahHeadline !== undefined) {
		conditions.push(eq(berita.apakahHeadline, options.apakahHeadline));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(berita)
		.where(whereClause);

	return Number(result[0].count);
};

interface FindBeritaByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findBeritaById = async (params: FindBeritaByIdParams) => {
	const { id, client = db } = params;
	const result = await client.query.berita.findFirst({
		where: eq(berita.id, id),
		with: {
			kategori: { columns: { id: true, nama: true, slug: true } },
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});
	return result as BeritaDetail | undefined;
};

interface FindBeritaBySlugParams {
	slug: string;
	client?: typeof db | DbTransaction;
}

export interface FindSaranBeritaParams {
	beritaId: string;
	kategoriId?: string;
	limit?: number;
	client?: typeof db | DbTransaction;
}

export const findSaranBerita = async (params: FindSaranBeritaParams) => {
	const { beritaId, kategoriId, limit = 5, client = db } = params;
	const conditions = [eq(berita.status, STATUS.PUBLISHED), ne(berita.id, beritaId)];

	const orderBy: SQL[] = [];
	if (kategoriId) {
		orderBy.push(desc(sql`CASE WHEN ${berita.kategoriId} = ${kategoriId} THEN 1 ELSE 0 END`));
	}
	orderBy.push(desc(berita.publishedAt), desc(berita.createdAt));

	const result = await client
		.select({
			id: berita.id,
			kategoriId: berita.kategoriId,
			judul: berita.judul,
			slug: berita.slug,
			ringkasan: berita.ringkasan,
			tags: berita.tags,
			gambarSampul: berita.gambarSampul,
			captionGambar: berita.captionGambar,
			waktuBaca: berita.waktuBaca,
			penulis: berita.penulis,
			apakahHeadline: berita.apakahHeadline,
			views: berita.views,
			status: berita.status,
			publishedAt: berita.publishedAt,
			createdAt: berita.createdAt,
			updatedAt: berita.updatedAt,
			kategori: { id: kategoriBerita.id, nama: kategoriBerita.nama, slug: kategoriBerita.slug }
		})
		.from(berita)
		.leftJoin(kategoriBerita, eq(berita.kategoriId, kategoriBerita.id))
		.where(and(...conditions))
		.limit(limit)
		.orderBy(...orderBy);

	return result as BeritaList[];
};

export const findBeritaBySlug = async (params: FindBeritaBySlugParams) => {
	const { slug, client = db } = params;
	const result = await client.query.berita.findFirst({
		where: eq(berita.slug, slug),
		with: {
			kategori: { columns: { id: true, nama: true, slug: true } },
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } }
		}
	});

	if (!result) return undefined;

	const saranBerita = await findSaranBerita({
		beritaId: result.id,
		kategoriId: result.kategoriId,
		limit: 5,
		client
	});

	return { ...result, saranBerita } as BeritaDetail;
};

interface FindHeadlineBeritaParams {
	limit?: number;
	client?: typeof db | DbTransaction;
}

export const findHeadlineBerita = async (
	params: FindHeadlineBeritaParams
): Promise<BeritaList[]> => {
	const { limit = 5, client = db } = params;
	const result = await client
		.select({
			id: berita.id,
			kategoriId: berita.kategoriId,
			judul: berita.judul,
			slug: berita.slug,
			ringkasan: berita.ringkasan,
			gambarSampul: berita.gambarSampul,
			captionGambar: berita.captionGambar,
			waktuBaca: berita.waktuBaca,
			penulis: berita.penulis,
			apakahHeadline: berita.apakahHeadline,
			views: berita.views,
			status: berita.status,
			publishedAt: berita.publishedAt,
			createdAt: berita.createdAt,
			updatedAt: berita.updatedAt,
			kategori: { id: kategoriBerita.id, nama: kategoriBerita.nama, slug: kategoriBerita.slug }
		})
		.from(berita)
		.leftJoin(kategoriBerita, eq(berita.kategoriId, kategoriBerita.id))
		.where(and(eq(berita.status, STATUS.PUBLISHED), eq(berita.apakahHeadline, true)))
		.limit(limit)
		.orderBy(desc(berita.publishedAt), desc(berita.createdAt));

	return result;
};

interface FindPopularBeritaParams {
	limit?: number;
	client?: typeof db | DbTransaction;
}

export const findPopularBerita = async (params: FindPopularBeritaParams) => {
	const { limit = 5, client = db } = params;
	const result = await client
		.select({
			id: berita.id,
			kategoriId: berita.kategoriId,
			judul: berita.judul,
			slug: berita.slug,
			ringkasan: berita.ringkasan,
			gambarSampul: berita.gambarSampul,
			captionGambar: berita.captionGambar,
			waktuBaca: berita.waktuBaca,
			penulis: berita.penulis,
			apakahHeadline: berita.apakahHeadline,
			views: berita.views,
			status: berita.status,
			publishedAt: berita.publishedAt,
			createdAt: berita.createdAt,
			updatedAt: berita.updatedAt,
			kategori: { id: kategoriBerita.id, nama: kategoriBerita.nama, slug: kategoriBerita.slug }
		})
		.from(berita)
		.leftJoin(kategoriBerita, eq(berita.kategoriId, kategoriBerita.id))
		.where(eq(berita.status, STATUS.PUBLISHED))
		.limit(limit)
		.orderBy(desc(berita.views), desc(berita.publishedAt), desc(berita.createdAt));

	return result as BeritaList[];
};

interface InsertBeritaParams {
	data: BeritaInsert;
	client?: typeof db | DbTransaction;
}

export const insertBerita = async (params: InsertBeritaParams) => {
	const { data, client = db } = params;
	const result = await client.insert(berita).values(data).returning();
	return result[0];
};

interface UpdateBeritaParams {
	id: string;
	data: Partial<BeritaInsert>;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}

export const updateBerita = async (params: UpdateBeritaParams) => {
	const { id, data, client = db, query } = params;
	const conditions: SQL[] = [eq(berita.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(berita.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.update(berita).set(data).where(whereClause).returning();
	return result[0];
};

interface DeleteBeritaParams {
	id: string;
	query?: { lt?: { status?: number } };
	client?: typeof db | DbTransaction;
}

export const deleteBerita = async (params: DeleteBeritaParams) => {
	const { id, client = db, query } = params;
	const conditions: SQL[] = [eq(berita.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(berita.status, query.lt.status));
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client.delete(berita).where(whereClause).returning({ id: berita.id });
	return result.length > 0;
};

interface IncrementBeritaViewsParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const incrementBeritaViews = async (params: IncrementBeritaViewsParams) => {
	const { id, client = db } = params;
	const result = await client
		.update(berita)
		.set({ views: sql`${berita.views} + 1` })
		.where(eq(berita.id, id))
		.returning({ id: berita.id, views: berita.views });
	return result[0];
};

interface CountBeritaByKategoriIdParams {
	kategoriId: string;
	client?: typeof db | DbTransaction;
}

export const countBeritaByKategoriId = async (params: CountBeritaByKategoriIdParams) => {
	const { kategoriId, client = db } = params;
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(berita)
		.where(eq(berita.kategoriId, kategoriId));
	return Number(result[0].count);
};
