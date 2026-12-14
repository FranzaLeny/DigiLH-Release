import { STATUS, STATUS_LABEL } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type {
	SuratKlasifikasiInput,
	SuratKlasifikasiInsert,
	SuratKlasifikasiUpdateInput
} from './klasifikasi-surat.model';
import {
	type CountSuratKlasifikasiOptions,
	countSuratKlasifikasi,
	deleteSuratKlasifikasi,
	type FindManySuratKlasifikasiOptions,
	findManySuratKlasifikasi,
	findSuratKlasifikasiById,
	insertSuratKlasifikasi,
	updateSuratKlasifikasi
} from './klasifikasi-surat.repository';

export type GetSuratKlasifikasiListOptions = FindManySuratKlasifikasiOptions & { page?: number };

export const getSuratKlasifikasiList = async (options: GetSuratKlasifikasiListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySuratKlasifikasi({ options: { ...findOptions, limit, offset } }),
		countSuratKlasifikasi({ options: { ...findOptions } })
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

export const getSuratKlasifikasiCount = async (options: CountSuratKlasifikasiOptions) => {
	const result = await countSuratKlasifikasi({ options });
	return { count: result };
};

export const getSuratKlasifikasiById = async (id: string) => {
	return resolveOrThrow(() => findSuratKlasifikasiById({ id }), {
		id,
		dataName: 'Klasifikasi Surat'
	});
};

export const createSuratKlasifikasi = async (data: SuratKlasifikasiInput, userId: string) => {
	const insertData: SuratKlasifikasiInsert = {
		...data,
		createdBy: userId,
		updatedBy: userId,
		status: STATUS.DRAFT
	};
	return insertSuratKlasifikasi({ data: insertData });
};

export const modifySuratKlasifikasi = async (
	id: string,
	data: SuratKlasifikasiUpdateInput,
	session: SessionUser
) => {
	const updateData: Partial<SuratKlasifikasiInsert> = { ...data, updatedBy: session.userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;
	const isFlagOnlyUpdate =
		Object.keys(data).length > 0 && Object.keys(data).every((key) => key === 'kategori');

	const query = isStatusUpdate
		? undefined
		: isFlagOnlyUpdate
			? { lt: { status: STATUS.ARCHIVED } }
			: { lt: { status: STATUS.ACTIVE } };

	const result = await updateSuratKlasifikasi({ id, data: updateData, query });

	if (result) return result;

	return validateOrThrow(() => findSuratKlasifikasiById({ id }), {
		id,
		dataName: 'Klasifikasi Surat',
		shouldLock: (check) =>
			!!check && (isFlagOnlyUpdate ? check.status >= STATUS.ARCHIVED : check.status >= STATUS.ACTIVE),
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeSuratKlasifikasi = async (id: string) => {
	const result = await deleteSuratKlasifikasi({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findSuratKlasifikasiById({ id }), {
		id,
		dataName: 'Klasifikasi Surat',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
