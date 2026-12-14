import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { PengaduanInput, PengaduanInsert, PengaduanUpdateInput } from './pengaduan.model';
import {
	type CountPengaduanOptions,
	countPengaduan,
	deletePengaduan,
	type FindManyPengaduanOptions,
	findManyPengaduan,
	findPengaduanById,
	insertPengaduan,
	updatePengaduan
} from './pengaduan.repository';
import { PenerimaSchema } from './pengaduan.validator';

export type GetPengaduanListOptions = FindManyPengaduanOptions & { page?: number };

export const getPengaduanList = async (options: GetPengaduanListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyPengaduan({ options: { ...findOptions, limit, offset } }),
		countPengaduan({ options: { search: options.search, status: findOptions.status } })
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

export const getPengaduanCount = async (options?: CountPengaduanOptions) => {
	const result = await countPengaduan({ options });
	return { count: result };
};

export const getPengaduanById = async (id: string) => {
	return resolveOrThrow(() => findPengaduanById({ id }), { dataName: 'Layanan Pengaduan', id });
};

export const createPengaduan = async (payload: PengaduanInput, session?: SessionUser) => {
	const data: PengaduanInsert = {
		...payload,
		status: STATUS.DRAFT,
		createdBy: session?.userId || null,
		updatedBy: session?.userId || null
	};
	if (session?.userId) {
		PenerimaSchema.parse(payload);
		data.status = STATUS.ACCEPTED;
	}
	return insertPengaduan({ data });
};

export const modifyPengaduan = async (
	id: string,
	payload: PengaduanUpdateInput,
	session?: SessionUser
) => {
	const data: Partial<PengaduanInsert> = { ...payload, updatedBy: session?.userId || null };

	const isStatusUpdate =
		Object.keys(payload).length > 0 && Object.keys(payload).every((key) => key === 'status');

	const { success } = PenerimaSchema.safeParse(payload);

	if (success) {
		data.status = STATUS.ACCEPTED;
	}
	const result = await updatePengaduan({
		id,
		data,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.FINALIZED } }
	});

	if (result) return result;

	return validateOrThrow(() => findPengaduanById({ id }), {
		id,
		dataName: 'Layanan Pengaduan',
		shouldLock: (check) => !!check && check.status >= STATUS.FINALIZED,
		lockedMessage: 'Data tidak dapat diubah karena sudah dalam status final.'
	});
};

export const removePengaduan = async (id: string) => {
	const result = await deletePengaduan({ id, query: { lt: { status: STATUS.FINALIZED } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findPengaduanById({ id }), {
		id,
		dataName: 'Layanan Pengaduan',
		shouldLock: (check) => !!check && check.status >= STATUS.FINALIZED,
		lockedMessage: 'Data tidak dapat dihapus karena sudah dalam status final.'
	});
};
