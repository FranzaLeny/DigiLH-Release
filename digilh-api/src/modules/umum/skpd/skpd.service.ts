import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { SkpdInput, SkpdInsert, SkpdUpdateInput } from './skpd.model';
import {
	type CountSkpdOptions,
	countSkpd,
	deleteSkpd,
	type FindManySkpdOptions,
	findDefaultSkpd,
	findManySkpd,
	findSkpdById,
	findSkpdPrerequisites,
	insertSkpd,
	updateSkpd,
	updateSkpdResetDefault
} from './skpd.repository';

export type GetSkpdListOptions = FindManySkpdOptions & { page?: number };

export const getSkpdDefault = () => findDefaultSkpd();

export const getSkpdList = async (options: GetSkpdListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [skpds, total] = await Promise.all([
		findManySkpd({ options: { ...findOptions, limit, offset } }),
		countSkpd({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: skpds,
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

export const getSkpdCount = async (options: CountSkpdOptions) => {
	const result = await countSkpd({ options });
	return { count: result };
};

export const getSkpdById = async (id: string, include?: 'subSkpd'[]) => {
	return resolveOrThrow(() => findSkpdById({ id, relations: include }), { id, dataName: 'SKPD' });
};

export const getSkpdPrerequisites = async (id: string, tahun: number) => {
	return resolveOrThrow(() => findSkpdPrerequisites({ id, tahun }), { id, dataName: 'SKPD' });
};

const validateSkpdHierarchy = async (params: {
	isSkpd: number;
	isSubUnit: number;
	skpdId: string | null | undefined;
	currentId?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { isSkpd, isSubUnit, skpdId, currentId, client = db } = params;

	if (isSkpd === 1) {
		if (isSubUnit === 1) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_SKPD_TYPE',
				message: 'SKPD (PA) tidak boleh sekaligus menjadi Unit Organisasi.'
			});
		}
		if (skpdId) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_SKPD_PARENT',
				message: 'SKPD (PA) tidak boleh memiliki SKPD induk.'
			});
		}
		return;
	}

	if (!skpdId) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'SKPD_PARENT_REQUIRED',
			message: 'SKPD induk wajib diisi untuk Sub SKPD atau Unit Organisasi.'
		});
	}

	if (currentId && skpdId === currentId) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'INVALID_SKPD_PARENT',
			message: 'SKPD induk tidak boleh mengarah ke dirinya sendiri.'
		});
	}

	const parent = await findSkpdById({ id: skpdId, client });
	if (!parent) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'SKPD_PARENT_NOT_FOUND',
			message: 'SKPD induk tidak ditemukan.'
		});
	}

	if (isSubUnit === 0 && parent.isSkpd !== 1) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'INVALID_SKPD_PARENT',
			message: 'Sub SKPD (KPA) harus menginduk ke SKPD / OPD (PA).'
		});
	}

	if (isSubUnit === 1 && parent.isSubUnit !== 0) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'INVALID_SKPD_PARENT',
			message: 'Unit Organisasi harus menginduk ke SKPD (PA) atau Sub SKPD (KPA).'
		});
	}
};

export const assertSkpdPaOrKpa = async (params: {
	skpdId: string;
	contextLabel: string;
	client?: typeof db | DbTransaction;
}) => {
	const { skpdId, contextLabel, client = db } = params;
	const target = await findSkpdById({ id: skpdId, client });
	if (!target) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'SKPD_NOT_FOUND',
			message: 'SKPD tidak ditemukan.'
		});
	}
	if (target.isSubUnit !== 0) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'SKPD_NOT_PA_OR_KPA',
			message: `${contextLabel} hanya boleh melekat pada SKPD (PA) atau Sub SKPD (KPA), bukan Unit Organisasi.`
		});
	}
	return target;
};

export const createSkpd = async (data: SkpdInput, userId: string) => {
	await validateSkpdHierarchy({
		isSkpd: data.isSkpd ?? 0,
		isSubUnit: data.isSubUnit ?? 0,
		skpdId: data.skpdId
	});

	const insertData: SkpdInsert = {
		...data,
		status: STATUS.DRAFT,
		isDefault: 0,
		createdBy: userId,
		updatedBy: userId
	};
	return insertSkpd({ data: insertData });
};

export const modifySkpd = async (id: string, data: SkpdUpdateInput, userId: string) => {
	const updateData: Partial<SkpdInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;
	const isDefaultFlag = 'isDefault' in data;

	return db.transaction(async (tx) => {
		if (isDefaultFlag && data.isDefault === 1) {
			await updateSkpdResetDefault({ client: tx });
		}

		if (
			!isStatusUpdate &&
			!isDefaultFlag &&
			(data.isSkpd !== undefined || data.isSubUnit !== undefined || data.skpdId !== undefined)
		) {
			const existing = await findSkpdById({ id, client: tx });
			if (existing && existing.status < STATUS.ACTIVE) {
				await validateSkpdHierarchy({
					isSkpd: data.isSkpd ?? existing.isSkpd,
					isSubUnit: data.isSubUnit ?? existing.isSubUnit,
					skpdId: data.skpdId !== undefined ? data.skpdId : existing.skpdId,
					currentId: id,
					client: tx
				});
			}
		}

		const result = await updateSkpd({
			id,
			data: {
				...updateData,
				isDefault: isDefaultFlag ? 1 : 0,
				status: isDefaultFlag ? STATUS.ACTIVE : updateData.status
			},
			client: tx,
			query: isStatusUpdate
				? undefined
				: { lt: { status: isDefaultFlag ? STATUS.FINALIZED : STATUS.ACTIVE } }
		});

		if (result) return result;

		return validateOrThrow(() => findSkpdById({ id, client: tx }), {
			id,
			dataName: 'SKPD',
			shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
			lockedMessage: (check) =>
				`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat diubah.`
		});
	});
};

export const removeSkpd = async (id: string) => {
	const result = await deleteSkpd({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findSkpdById({ id }), {
		id,
		dataName: 'SKPD',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat dihapus lagi`
	});
};
