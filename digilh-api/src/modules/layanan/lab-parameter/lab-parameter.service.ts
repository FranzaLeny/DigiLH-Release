import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type {
	LabBakuMutuInput,
	LabBakuMutuRow,
	LabBakuMutuUpdateInput,
	LabMetodeParameterInput,
	LabMetodeParameterRow,
	LabMetodeParameterUpdateInput,
	LabParameterDetail,
	LabParameterInput,
	LabParameterQueryFilter,
	LabParameterRow,
	LabParameterUpdateInput
} from './lab-parameter.model';
import {
	countParameter,
	deleteBakuMutu,
	deleteMetode,
	deleteParameter,
	findBakuMutuById,
	findManyParameter,
	findMetodeById,
	findParameterById,
	insertBakuMutu,
	insertMetode,
	insertParameter,
	updateBakuMutu,
	updateMetode,
	updateParameter
} from './lab-parameter.repository';
import { validateBakuMutuFormat } from './lab-parameter.validator';

export const getParameterList = async (filter?: LabParameterQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyParameter({ filter }),
		countParameter({ filter })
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

export const getParameterById = async (id: string): Promise<LabParameterDetail> => {
	return resolveOrThrow(() => findParameterById({ id }), { id, dataName: 'Parameter Laboratorium' });
};

export const createParameter = async (params: {
	data: LabParameterInput;
	userId?: string;
}): Promise<LabParameterDetail> => {
	const { metode, bakuMutu, ...parameterData } = params.data;

	return await db.transaction(async (tx) => {
		const created = await insertParameter({
			client: tx,
			data: {
				...parameterData,
				urutan: parameterData.urutan ?? 0,
				status: STATUS.ACTIVE,
				createdBy: params.userId,
				updatedBy: params.userId
			}
		});

		if (metode) {
			await insertMetode({
				client: tx,
				data: {
					parameterId: created.id,
					namaMetode: metode.namaMetode,
					biaya: metode.biaya,
					dasarHukumBiaya: metode.dasarHukumBiaya,
					instruksiKerjaDokumenId: metode.instruksiKerjaDokumenId,
					keterangan: metode.keterangan,
					status: STATUS.ACTIVE,
					createdBy: params.userId,
					updatedBy: params.userId
				}
			});
		}

		if (bakuMutu) {
			await insertBakuMutu({
				client: tx,
				data: {
					parameterId: created.id,
					nomorRegulasi: bakuMutu.nomorRegulasi ?? null,
					bakuMutu: bakuMutu.bakuMutu ?? null,
					jenisRumus: bakuMutu.jenisRumus,
					keterangan: bakuMutu.keterangan ?? null,
					status: STATUS.ACTIVE,
					createdBy: params.userId,
					updatedBy: params.userId
				}
			});
		}

		return await resolveOrThrow(() => findParameterById({ client: tx, id: created.id }), {
			id: created.id,
			dataName: 'Parameter Laboratorium'
		});
	});
};

export const modifyParameter = async (params: {
	id: string;
	data: LabParameterUpdateInput;
	userId?: string;
}): Promise<LabParameterRow> => {
	const { id, data, userId } = params;
	await getParameterById(id);

	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const updated = await updateParameter({
		id,
		data: { ...data, updatedBy: userId },
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.LOCKED } }
	});

	if (updated) return updated;

	return validateOrThrow(() => findParameterById({ id }), {
		id,
		dataName: 'Parameter Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
	});
};

export const removeParameter = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteParameter({ id, query: { lt: { status: STATUS.LOCKED } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findParameterById({ id }), {
		id,
		dataName: 'Parameter Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedErrorCode: 'PARAMETER_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat dihapus lagi.`
	});
};

// --- Metode Service ---

export const addMetode = async (params: {
	parameterId: string;
	data: LabMetodeParameterInput;
	userId?: string;
}): Promise<LabMetodeParameterRow> => {
	await getParameterById(params.parameterId);

	return await insertMetode({
		data: {
			parameterId: params.parameterId,
			namaMetode: params.data.namaMetode,
			biaya: params.data.biaya,
			dasarHukumBiaya: params.data.dasarHukumBiaya,
			instruksiKerjaDokumenId: params.data.instruksiKerjaDokumenId,
			keterangan: params.data.keterangan,
			status: STATUS.ACTIVE,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyMetode = async (params: {
	parameterId: string;
	metodeId: string;
	data: LabMetodeParameterUpdateInput;
	userId?: string;
}): Promise<LabMetodeParameterRow> => {
	const { parameterId, metodeId, data, userId } = params;

	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const updated = await updateMetode({
		id: metodeId,
		data: { ...data, updatedBy: userId },
		query: { lt: isStatusUpdate ? undefined : { status: STATUS.LOCKED }, parameterId: parameterId }
	});

	if (updated) return updated;

	return validateOrThrow(() => findMetodeById({ id: metodeId, query: { parameterId } }), {
		id: metodeId,
		dataName: 'Metode Analisis Parameter',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
	});
};

export const removeMetode = async (params: {
	parameterId: string;
	metodeId: string;
}): Promise<{ deleted: true }> => {
	const result = await deleteMetode({
		id: params.metodeId,
		query: { lt: { status: STATUS.LOCKED }, parameterId: params.parameterId }
	});

	if (result) return { deleted: true };

	return validateOrThrow(
		() => findMetodeById({ id: params.metodeId, query: { parameterId: params.parameterId } }),
		{
			id: params.metodeId,
			dataName: 'Metode Analisis Parameter',
			shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
			lockedErrorCode: 'METODE_LOCKED',
			lockedStatusCode: 422,
			lockedMessage: (check) =>
				`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat dihapus lagi.`
		}
	);
};

export const addBakuMutu = async (params: {
	parameterId: string;
	data: LabBakuMutuInput;
	userId?: string;
}): Promise<LabBakuMutuRow> => {
	await getParameterById(params.parameterId);

	return await insertBakuMutu({
		data: {
			parameterId: params.parameterId,
			nomorRegulasi: params.data.nomorRegulasi ?? null,
			bakuMutu: params.data.bakuMutu ?? null,
			jenisRumus: params.data.jenisRumus,
			keterangan: params.data.keterangan ?? null,
			status: STATUS.ACTIVE,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyBakuMutu = async (params: {
	parameterId: string;
	bakuMutuId: string;
	data: LabBakuMutuUpdateInput;
	userId?: string;
}): Promise<LabBakuMutuRow> => {
	const { parameterId, bakuMutuId, data, userId } = params;

	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	if (!isStatusUpdate && data.bakuMutu !== undefined && data.jenisRumus === undefined) {
		const existing = await resolveOrThrow(
			() => findBakuMutuById({ id: bakuMutuId, query: { parameterId } }),
			{
				id: bakuMutuId,
				dataName: 'Baku Mutu Lingkungan',
				shouldError: (check) => check.status >= STATUS.LOCKED,
				errorStatusCode: 422,
				errorCode: 'BAKU_MUTU_LOCKED',
				errorMessage: (check) =>
					`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
			}
		);
		const formatError = validateBakuMutuFormat(existing.jenisRumus, data.bakuMutu);
		if (formatError) {
			throw new AppError({ statusCode: 400, errorCode: 'INVALID_BAKU_MUTU', message: formatError });
		}
	}

	const updated = await updateBakuMutu({
		id: bakuMutuId,
		data: { ...data, updatedBy: userId },
		query: { parameterId, lt: isStatusUpdate ? undefined : { status: STATUS.LOCKED } }
	});

	if (updated) return updated;

	return validateOrThrow(() => findBakuMutuById({ id: bakuMutuId, query: { parameterId } }), {
		id: bakuMutuId,
		dataName: 'Baku Mutu Lingkungan',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
	});
};

export const removeBakuMutu = async (params: {
	parameterId: string;
	bakuMutuId: string;
}): Promise<{ deleted: true }> => {
	const result = await deleteBakuMutu({
		id: params.bakuMutuId,
		query: { lt: { status: STATUS.LOCKED }, parameterId: params.parameterId }
	});

	if (result) return { deleted: true };

	return validateOrThrow(
		() => findBakuMutuById({ id: params.bakuMutuId, query: { parameterId: params.parameterId } }),
		{
			id: params.bakuMutuId,
			dataName: 'Baku Mutu Lingkungan',
			shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
			lockedErrorCode: 'BAKU_MUTU_LOCKED',
			lockedStatusCode: 422,
			lockedMessage: (check) =>
				`Data dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat dihapus lagi.`
		}
	);
};
