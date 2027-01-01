import { STATUS, STATUS_LABEL } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { getRoleAccess } from '@/core/lib/auth-access';

import type {
	BeritaInput,
	BeritaInsert,
	BeritaUpdateInput,
	KategoriBeritaInput,
	KategoriBeritaInsert,
	KategoriBeritaUpdateInput
} from './berita.model';
import {
	type CountBeritaOptions,
	countBerita,
	countBeritaByKategoriId,
	deleteBerita,
	type FindManyBeritaOptions,
	findBeritaById,
	findBeritaBySlug,
	findHeadlineBerita,
	findManyBerita,
	findPopularBerita,
	incrementBeritaViews,
	insertBerita,
	updateBerita
} from './berita.repository';
import {
	countKategoriBerita,
	deleteKategoriBerita,
	type FindManyKategoriBeritaOptions,
	findKategoriBeritaById,
	findManyKategoriBerita,
	insertKategoriBerita,
	updateKategoriBerita
} from './berita-kategori.repository';

export const slugify = (text: string): string => {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, '')
		.replace(/[\s_-]+/g, '-')
		.replace(/^-+|-+$/g, '');
};

export type GetBeritaListOptions = FindManyBeritaOptions & { page?: number };

export const getBeritaList = async (options: GetBeritaListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyBerita({ options: { ...findOptions, limit, offset } }),
		countBerita({
			options: {
				search: options.search,
				tag: findOptions.tag,
				status: findOptions.status,
				kategoriId: findOptions.kategoriId,
				apakahHeadline: findOptions.apakahHeadline
			}
		})
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: data,
		meta: {
			total,
			totalPages,
			currentPage: page,
			nextPage: page < totalPages ? page + 1 : null,
			prevPage: page > 1 ? page - 1 : null,
			limit
		}
	};
};

export const getBeritaCount = async (options?: CountBeritaOptions) => {
	const result = await countBerita({ options });
	return { count: result };
};

export const getBeritaById = async (id: string, session?: { hasPermission?: boolean }) => {
	const result = await resolveOrThrow(() => findBeritaById({ id }), { dataName: 'Berita', id });

	if (!session?.hasPermission && result.status !== STATUS.PUBLISHED) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Berita tidak ditemukan.'
		});
	}

	return result;
};

export const getBeritaBySlug = async (slug: string, session?: { hasPermission?: boolean }) => {
	const result = await resolveOrThrow(() => findBeritaBySlug({ slug }), {
		dataName: 'Berita',
		notFoundMessage: 'Berita tidak ditemukan.'
	});

	if (!session?.hasPermission && result.status !== STATUS.PUBLISHED) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Berita tidak ditemukan.'
		});
	}

	await incrementBeritaViews({ id: result.id });
	result.views += 1;

	return result;
};

export const getHeadlineBerita = async (limit = 5) => {
	const items = await findHeadlineBerita({ limit });
	return { items };
};

export const getPopularBerita = async (limit = 5) => {
	const items = await findPopularBerita({ limit });
	return { items };
};

export const createBerita = async (payload: BeritaInput, session?: SessionUser) => {
	const kategori = await findKategoriBeritaById({ id: payload.kategoriId });
	if (!kategori) {
		throw new AppError({
			statusCode: 400,
			errorCode: 'KATEGORI_NOT_FOUND',
			message: 'Kategori berita tidak ditemukan.'
		});
	}

	const slug = slugify(payload.judul);
	if (!slug) {
		throw new AppError({
			statusCode: 400,
			errorCode: 'INVALID_SLUG',
			message: 'Slug berita tidak valid.'
		});
	}
	const { publishedAt: rawPublishedAt, ...restPayload } = payload;

	const publishedAt = rawPublishedAt ? new Date(rawPublishedAt) : null;

	const data: BeritaInsert = {
		...restPayload,
		slug,
		views: 0,
		status: STATUS.DRAFT,
		publishedAt,
		createdBy: session?.userId || null,
		updatedBy: session?.userId || null
	};

	return insertBerita({ data });
};

export const modifyBerita = async (
	id: string,
	payload: BeritaUpdateInput,
	session?: SessionUser
) => {
	const { hasPermission } = getRoleAccess(session?.role, { berita: ['publish'] });
	if (payload?.status && payload.status >= STATUS.PUBLISHED && !hasPermission) {
		throw new AppError({
			statusCode: 403,
			errorCode: 'FORBIDDEN',
			message: 'Anda tidak memiliki hak akses untuk mengubah status berita menjadi publish.'
		});
	}
	const slug = payload.judul ? slugify(payload.judul) : undefined;
	const { publishedAt: rawPublishedAt, ...restPayload } = payload;

	let publishedAt: Date | null | undefined = rawPublishedAt
		? new Date(rawPublishedAt)
		: rawPublishedAt === null
			? null
			: undefined;

	if (payload.status === STATUS.PUBLISHED && !publishedAt) {
		publishedAt = new Date();
	}

	const isStatusUpdate = Object.keys(payload).length === 1 && 'status' in payload;

	const data: Partial<BeritaInsert> = {
		...restPayload,
		...(slug ? { slug } : {}),
		...(publishedAt !== undefined ? { publishedAt } : {}),
		updatedBy: session?.userId || null
	};

	const result = await updateBerita({
		id,
		data,
		query: isStatusUpdate
			? hasPermission
				? undefined
				: { lt: { status: STATUS.FINALIZED } }
			: { lt: { status: STATUS.PENDING } }
	});

	if (result) return result;

	return validateOrThrow(() => findBeritaById({ id }), {
		id,
		dataName: 'Berita',
		shouldLock: (check) => !!check && check.status >= STATUS.PENDING,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeBerita = async (id: string) => {
	const result = await deleteBerita({ id, query: { lt: { status: STATUS.PENDING } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findBeritaById({ id }), {
		id,
		dataName: 'Berita',
		shouldLock: (check) => !!check && check.status >= STATUS.PENDING,
		lockedErrorCode: 'BERITA_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};

export type GetKategoriBeritaListOptions = FindManyKategoriBeritaOptions & { page?: number };

export const getKategoriBeritaList = async (options: GetKategoriBeritaListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyKategoriBerita({ options: { ...findOptions, limit, offset } }),
		countKategoriBerita({ options: { search: options.search, status: findOptions.status } })
	]);

	const totalPages = Math.ceil(total / limit) || 1;

	return {
		items,
		meta: {
			total,
			totalPages,
			currentPage: page,
			nextPage: page < totalPages ? page + 1 : null,
			prevPage: page > 1 ? page - 1 : null,
			limit
		}
	};
};

export const getKategoriBeritaById = async (id: string) => {
	return resolveOrThrow(() => findKategoriBeritaById({ id }), { dataName: 'Kategori Berita', id });
};

export const createKategoriBerita = async (payload: KategoriBeritaInput, session?: SessionUser) => {
	const slug = slugify(payload.nama);
	if (!slug) {
		throw new AppError({
			statusCode: 400,
			errorCode: 'INVALID_SLUG',
			message: 'Slug kategori tidak valid.'
		});
	}

	const data: KategoriBeritaInsert = {
		...payload,
		slug,
		status: STATUS.ACTIVE,
		createdBy: session?.userId || null,
		updatedBy: session?.userId || null
	};

	return insertKategoriBerita({ data });
};

export const modifyKategoriBerita = async (
	id: string,
	payload: KategoriBeritaUpdateInput,
	session?: SessionUser
) => {
	const isStatusUpdate = Object.keys(payload).length === 1 && 'status' in payload;
	const slug = payload.nama ? slugify(payload.nama) : undefined;

	const data: Partial<KategoriBeritaInsert> = {
		...payload,
		...(slug ? { slug } : {}),
		updatedBy: session?.userId || null
	};

	const result = await updateKategoriBerita({
		id,
		data,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.LOCKED } }
	});
	if (result) return result;

	return validateOrThrow(() => findKategoriBeritaById({ id }), {
		id,
		dataName: 'Kategori Berita',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeKategoriBerita = async (id: string) => {
	const beritaCount = await countBeritaByKategoriId({ kategoriId: id });
	if (beritaCount > 0) {
		throw new AppError({
			statusCode: 400,
			errorCode: 'KATEGORI_HAS_BERITA',
			message: 'Kategori berita tidak dapat dihapus karena masih digunakan oleh berita.'
		});
	}

	const result = await deleteKategoriBerita({ id, query: { lt: { status: STATUS.LOCKED } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findKategoriBeritaById({ id }), {
		id,
		dataName: 'Kategori Berita',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedErrorCode: 'KATEGORI_BERITA_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};

export { generateBeritaWithAi } from './berita-ai.service';
