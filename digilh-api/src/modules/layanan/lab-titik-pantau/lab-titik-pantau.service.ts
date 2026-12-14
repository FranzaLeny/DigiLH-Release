import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type {
	LabTitikPantauInput,
	LabTitikPantauQueryFilter,
	LabTitikPantauRow,
	LabTitikPantauUpdateInput
} from './lab-titik-pantau.model';
import {
	countTitikPantau,
	deleteTitikPantau,
	findManyTitikPantau,
	findTitikPantauById,
	insertTitikPantau,
	updateTitikPantau
} from './lab-titik-pantau.repository';

export const getTitikPantauList = async (filter?: LabTitikPantauQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyTitikPantau({ filter }),
		countTitikPantau({ filter })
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

export const getTitikPantauById = async (id: string): Promise<LabTitikPantauRow> => {
	return resolveOrThrow(() => findTitikPantauById({ id }), {
		id,
		dataName: 'Titik Pantau Laboratorium'
	});
};

export const createTitikPantau = async (params: {
	data: LabTitikPantauInput;
	userId?: string;
}): Promise<LabTitikPantauRow> => {
	return await insertTitikPantau({
		data: {
			...params.data,
			status: STATUS.ACTIVE,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyTitikPantau = async (params: {
	id: string;
	data: LabTitikPantauUpdateInput;
	userId?: string;
}): Promise<LabTitikPantauRow> => {
	const { id, data, userId } = params;
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const updated = await updateTitikPantau({
		id,
		data: { ...data, updatedBy: userId },
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.LOCKED } }
	});

	if (updated) return updated;

	return validateOrThrow(() => findTitikPantauById({ id }), {
		id,
		dataName: 'Titik Pantau Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
	});
};

export const removeTitikPantau = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteTitikPantau({ id, query: { lt: { status: STATUS.LOCKED } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findTitikPantauById({ id }), {
		id,
		dataName: 'Titik Pantau Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedErrorCode: 'TITIK_PANTAU_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat dihapus lagi.`
	});
};
