import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { getRoleAccess } from '@core/lib/auth-access';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, forbidden, validateOrThrow } from '@core/utils/error';

import type {
	DokumenPublikDetail,
	DokumenPublikInput,
	DokumenPublikQueryFilter,
	DokumenPublikRow,
	DokumenPublikUpdateInput,
	KategoriDokumenInput,
	KategoriDokumenQueryFilter,
	KategoriDokumenRow,
	KategoriDokumenUpdateInput
} from './dokumen-publik.model';
import {
	countDokumenPublik,
	countKategoriDokumen,
	deleteDokumenPublik,
	deleteKategoriDokumen,
	findDokumenPublikById,
	findKategoriDokumenById,
	findManyDokumenPublik,
	findManyKategoriDokumen,
	insertDokumenPublik,
	insertKategoriDokumen,
	updateDokumenPublik,
	updateKategoriDokumen
} from './dokumen-publik.repository';

export const slugify = (text: string): string => {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, '')
		.replace(/[\s_-]+/g, '-')
		.replace(/^-+|-+$/g, '');
};

export const getKategoriDokumenList = async (options?: KategoriDokumenQueryFilter) => {
	const limit = options?.limit ?? 10;
	const page = options?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyKategoriDokumen({ options }),
		countKategoriDokumen({ options })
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

export const getKategoriDokumenById = async (id: string): Promise<KategoriDokumenRow> => {
	const item = await findKategoriDokumenById({ id });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Kategori dokumen tidak ditemukan.'
		});
	}
	return item;
};

export const createKategoriDokumen = async (params: {
	data: KategoriDokumenInput;
	userId?: string;
}): Promise<KategoriDokumenRow> => {
	const slug = slugify(params.data.nama);

	return await insertKategoriDokumen({
		data: {
			nama: params.data.nama,
			slug,
			deskripsi: params.data.deskripsi,
			urutan: params.data.urutan ?? 0,
			status: params.data.status ?? STATUS.ACTIVE,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyKategoriDokumen = async (params: {
	id: string;
	data: KategoriDokumenUpdateInput;
	userId?: string;
}): Promise<KategoriDokumenRow> => {
	const slug = params.data.nama ? slugify(params.data.nama) : undefined;
	const isStatusUpdate = Object.keys(params.data).length === 1 && 'status' in params.data;

	const updated = await updateKategoriDokumen({
		id: params.id,
		data: { ...params.data, ...(slug ? { slug } : {}), updatedBy: params.userId },
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.LOCKED } }
	});

	if (updated) return updated;

	return validateOrThrow(() => findKategoriDokumenById({ id: params.id }), {
		id: params.id,
		dataName: 'Kategori Dokumen',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeKategoriDokumen = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteKategoriDokumen({ id, query: { lt: { status: STATUS.LOCKED } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findKategoriDokumenById({ id }), {
		id,
		dataName: 'Kategori Dokumen',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedErrorCode: 'KATEGORI_DOKUMEN_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check?.status as keyof typeof STATUS_LABEL] || check?.status
			} tidak dapat dihapus lagi`
	});
};

export const getDokumenPublikList = async (filter: DokumenPublikQueryFilter) => {
	const limit = filter.limit ?? 10;
	const page = filter.page ?? 1;

	const [items, total] = await Promise.all([
		findManyDokumenPublik({ filter }),
		countDokumenPublik({ filter })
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

export const getDokumenPublikById = async (
	id: string,
	session?: { hasPermission?: boolean }
): Promise<DokumenPublikDetail> => {
	const item = await findDokumenPublikById({ id });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Dokumen publik tidak ditemukan.'
		});
	}

	if (!session?.hasPermission && item.status !== STATUS.PUBLISHED) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Dokumen publik tidak ditemukan.'
		});
	}

	return item;
};

export const createDokumenPublik = async (params: {
	data: DokumenPublikInput;
	userId?: string;
}): Promise<DokumenPublikRow> => {
	await getKategoriDokumenById(params.data.kategoriId);

	const slug = slugify(params.data.judul);

	return await insertDokumenPublik({
		data: {
			kategoriId: params.data.kategoriId,
			judul: params.data.judul,
			slug,
			nomorDokumen: params.data.nomorDokumen,
			tahun: params.data.tahun,
			deskripsi: params.data.deskripsi,
			fileUrl: params.data.fileUrl,
			fileTipe: params.data.fileTipe || null,
			fileUkuran: params.data.fileUkuran || null,
			fileSizeBytes: params.data.fileSizeBytes,
			apakahUnggulan: params.data.apakahUnggulan ?? false,
			status: STATUS.DRAFT,
			publishedAt: params.data.publishedAt ? new Date(params.data.publishedAt) : new Date(),
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyDokumenPublik = async (params: {
	id: string;
	data: DokumenPublikUpdateInput;
	session: SessionUser;
}): Promise<DokumenPublikRow> => {
	const isStatusUpdate = Object.keys(params.data).length === 1 && 'status' in params.data;

	if (params.data.status !== undefined) {
		const { hasPermission } = getRoleAccess(params.session.role, { dokumen_publik: ['publish'] });
		if (!hasPermission) {
			return forbidden();
		}
	}

	if (params.data.kategoriId) {
		await getKategoriDokumenById(params.data.kategoriId);
	}

	const slug = params.data.judul ? slugify(params.data.judul) : undefined;
	const { publishedAt, ...dataWithoutPublishedAt } = params.data;

	const updated = await updateDokumenPublik({
		id: params.id,
		data: {
			...dataWithoutPublishedAt,
			...(slug ? { slug } : {}),
			...(publishedAt ? { publishedAt: new Date(publishedAt) } : {}),
			updatedBy: params.session.userId
		},
		query: isStatusUpdate ? undefined : { eq: { status: STATUS.DRAFT } }
	});

	if (updated) return updated;

	return validateOrThrow(() => findDokumenPublikById({ id: params.id }), {
		id: params.id,
		dataName: 'Dokumen Publik',
		shouldLock: (check) => check.status !== STATUS.DRAFT,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat diubah.`
	});
};

export const removeDokumenPublik = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteDokumenPublik({ id, query: { eq: { status: STATUS.DRAFT } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findDokumenPublikById({ id }), {
		id,
		dataName: 'Dokumen Publik',
		shouldLock: (check) => !!check && check.status !== STATUS.DRAFT,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check?.status ?? 0] || check?.status} tidak dapat dihapus.`
	});
};
