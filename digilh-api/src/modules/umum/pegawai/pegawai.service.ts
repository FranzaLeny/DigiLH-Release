import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { assertSkpdPaOrKpa } from '@modules/umum/skpd/skpd.service';

import type { PegawaiInput, PegawaiInsert, PegawaiUpdateInput } from './pegawai.model';
import {
	type CountPegawaiOptions,
	countPegawai,
	deletePegawai,
	type FindManyPegawaiOptions,
	findManyPegawai,
	findPegawaiById,
	insertPegawai,
	updatePegawai
} from './pegawai.repository';

export type GetPegawaiListOptions = FindManyPegawaiOptions & { page?: number };

export const getPegawaiList = async (options: GetPegawaiListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyPegawai({ options: { ...findOptions, limit, offset } }),
		countPegawai({ options: { ...findOptions } })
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

export const getPegawaiCount = async (options: CountPegawaiOptions) => {
	const result = await countPegawai({ options });
	return { count: result };
};

export const getPegawaiById = async (id: string) => {
	return resolveOrThrow(() => findPegawaiById({ id }), { id, dataName: 'Pegawai' });
};

export const createPegawai = async (data: PegawaiInput, userId: string) => {
	await assertSkpdPaOrKpa({ skpdId: data.skpdId, contextLabel: 'Pegawai' });

	const insertData: PegawaiInsert = {
		...data,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};
	return insertPegawai({ data: insertData });
};

export const modifyPegawai = async (id: string, data: PegawaiUpdateInput, userId: string) => {
	if (data.skpdId) {
		await assertSkpdPaOrKpa({ skpdId: data.skpdId, contextLabel: 'Pegawai' });
	}

	const updateData: Partial<PegawaiInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updatePegawai({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findPegawaiById({ id }), {
		id,
		dataName: 'Pegawai',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removePegawai = async (id: string) => {
	const result = await deletePegawai({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findPegawaiById({ id }), {
		id,
		dataName: 'Pegawai',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
