import { DrizzleQueryError } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow } from '@core/utils/error';

import type {
	JenisNaskahInput,
	JenisNaskahInsert,
	JenisNaskahUpdateInput
} from './jenis-naskah.model';
import {
	countJenisNaskah,
	countJenisNaskahUsage,
	deleteJenisNaskah,
	type FindManyJenisNaskahOptions,
	findJenisNaskahById,
	findManyJenisNaskah,
	insertJenisNaskah,
	updateJenisNaskah
} from './jenis-naskah.repository';

export type GetJenisNaskahListOptions = FindManyJenisNaskahOptions & { page?: number };

const throwDuplicateJenisNaskah = (err: unknown): never => {
	if (
		err instanceof DrizzleQueryError &&
		err.cause &&
		'code' in err.cause &&
		err.cause.code === '23505'
	) {
		throw new AppError({
			message: 'Jenis Naskah dengan nama tersebut sudah ada.',
			errorCode: 'DUPLICATE_DATA',
			statusCode: 409
		});
	}
	throw err;
};

export const ensureJenisNaskahActive = async (
	id: string,
	client: typeof db | DbTransaction = db
) => {
	return resolveOrThrow(() => findJenisNaskahById({ id, client }), {
		id,
		dataName: 'Jenis Naskah',
		notFoundErrorCode: 'NOT_FOUND',
		shouldError: (d) => d.status !== STATUS.ACTIVE,
		errorCode: 'JENIS_NASKAH_INACTIVE',
		errorMessage: 'Jenis Naskah tidak aktif.',
		errorStatusCode: 422
	});
};

export const getJenisNaskahList = async (options: GetJenisNaskahListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyJenisNaskah({ options: { ...findOptions, limit, offset } }),
		countJenisNaskah({
			options: { search: options.search, status: options.status, isTerpusat: options.isTerpusat }
		})
	]);

	const totalPages = Math.ceil(total / limit);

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

export const getJenisNaskahById = async (id: string) => {
	return resolveOrThrow(() => findJenisNaskahById({ id }), {
		id,
		dataName: 'Jenis Naskah',
		notFoundErrorCode: 'NOT_FOUND'
	});
};

export const createJenisNaskah = async (data: JenisNaskahInput) => {
	try {
		return await insertJenisNaskah({ data: { ...data, status: STATUS.ACTIVE } as JenisNaskahInsert });
	} catch (err) {
		return throwDuplicateJenisNaskah(err);
	}
};

export const modifyJenisNaskah = async (id: string, data: JenisNaskahUpdateInput) => {
	try {
		return await resolveOrThrow(() => updateJenisNaskah({ id, data }), {
			id,
			dataName: 'Jenis Naskah',
			notFoundErrorCode: 'NOT_FOUND'
		});
	} catch (err) {
		return throwDuplicateJenisNaskah(err);
	}
};

export const removeJenisNaskah = async (id: string) => {
	return db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findJenisNaskahById({ id, client: tx }), {
			id,
			dataName: 'Jenis Naskah',
			notFoundErrorCode: 'NOT_FOUND'
		});

		const usageCount = await countJenisNaskahUsage({ id, client: tx });
		if (usageCount > 0) {
			throw new AppError({
				message: 'Jenis Naskah masih digunakan oleh data penomoran atau dokumen.',
				errorCode: 'DATA_IN_USE',
				statusCode: 409
			});
		}

		if (current.status === STATUS.ACTIVE) {
			throw new AppError({
				message: 'Jenis Naskah berstatus aktif tidak dapat dihapus. Nonaktifkan terlebih dahulu.',
				errorCode: 'DATA_LOCKED',
				statusCode: 422
			});
		}

		await deleteJenisNaskah({ id, client: tx });
		return { deleted: true };
	});
};
