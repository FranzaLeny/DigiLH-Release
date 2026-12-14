import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow, unprocessableEntity, validateOrThrow } from '@core/utils/error';
import { findPegawaiById } from '@modules/umum/pegawai/pegawai.repository';
import {
	decrementPenomoranNomorUrut,
	findPenomoranById,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';

import type {
	SuratMasukAgendaItem,
	SuratMasukAgendaQuery,
	SuratMasukInput,
	SuratMasukInsert,
	SuratMasukUpdateInput
} from './surat-masuk.model';
import {
	type CountSuratMasukOptions,
	countSuratMasuk,
	deleteSuratMasuk,
	type FindManySuratMasukOptions,
	findLatestLockedSuratMasukByPenomoran,
	findManySuratMasuk,
	findManySuratMasukAgenda,
	findSuratMasukById,
	findSuratMasukByIdForUpdate,
	insertSuratMasuk,
	updateSuratMasuk
} from './surat-masuk.repository';

export type GetSuratMasukListOptions = FindManySuratMasukOptions & { page?: number };

const formatPangkatSnapshot = (
	pg?: { pangkat: string | null; golongan: string; ruang: string | null } | null
): string | null => {
	if (!pg) return null;
	const gol = pg.ruang ? `${pg.golongan}/${pg.ruang}` : pg.golongan;
	return pg.pangkat ? `${pg.pangkat} (${gol})` : gol;
};

const validatePenomoranSuratMasuk = async (params: {
	penomoranId: string;
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, tahun, client = db } = params;
	const penomoran = await resolveOrThrow(() => findPenomoranById({ id: penomoranId, client }), {
		id: penomoranId,
		dataName: 'Penomoran Surat Masuk'
	});

	if (penomoran.kategori !== 'SURAT-MASUK') {
		throw new AppError({
			errorCode: 'INVALID_PENOMORAN_KATEGORI',
			message: 'Penomoran harus berkategori Surat Masuk.',
			statusCode: 422
		});
	}

	if (penomoran.tahun !== tahun) {
		throw new AppError({
			errorCode: 'PENOMORAN_TAHUN_MISMATCH',
			message: 'Tahun penomoran tidak sesuai dengan tahun tanggal terima.',
			statusCode: 422
		});
	}
};

const resolvePenerimaSnapshot = async (params: {
	pegawaiId?: string | null;
	namaPenerima?: string | null;
	client?: typeof db | DbTransaction;
}) => {
	const { pegawaiId, namaPenerima, client = db } = params;
	if (pegawaiId) {
		const pg = await resolveOrThrow(() => findPegawaiById({ id: pegawaiId, client }), {
			id: pegawaiId,
			dataName: 'Pegawai Penerima'
		});
		return {
			pegawaiId: pg.id,
			namaPenerima: pg.nama,
			nipPenerima: pg.nip ?? null,
			pangkatPenerima: formatPangkatSnapshot(pg.pangkatGolongan)
		};
	}

	return {
		pegawaiId: null,
		namaPenerima: namaPenerima || '',
		nipPenerima: null,
		pangkatPenerima: null
	};
};

export const getSuratMasukList = async (options: GetSuratMasukListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySuratMasuk({ options: { ...findOptions, limit, offset } }),
		countSuratMasuk({ options: { ...findOptions } })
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

export const getSuratMasukCount = async (options: CountSuratMasukOptions) => {
	const result = await countSuratMasuk({ options });
	return { count: result };
};

export const getSuratMasukById = async (id: string) => {
	return resolveOrThrow(() => findSuratMasukById({ id }), { id, dataName: 'Surat Masuk' });
};

export const createSuratMasuk = async (data: SuratMasukInput, userId: string) => {
	const tahun = parseInt(data.tanggalTerima.split('-')[0], 10);

	await validatePenomoranSuratMasuk({ penomoranId: data.penomoranId, tahun });
	const snapshot = await resolvePenerimaSnapshot({
		pegawaiId: data.pegawaiId,
		namaPenerima: data.namaPenerima
	});

	const insertData: SuratMasukInsert = {
		...data,
		...snapshot,
		tahun,
		noUrut: 0,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};

	return insertSuratMasuk({ data: insertData });
};

export const modifySuratMasuk = async (id: string, data: SuratMasukUpdateInput, userId: string) => {
	const existing = await resolveOrThrow(() => findSuratMasukById({ id }), {
		id,
		dataName: 'Surat Masuk'
	});

	if (existing.status >= STATUS.LOCKED) {
		unprocessableEntity('Data tidak dapat diubah karena sudah dikunci.');
	}

	const nextTanggalSurat = data.tanggalSurat ?? existing.tanggalSurat;
	const nextTanggalTerima = data.tanggalTerima ?? existing.tanggalTerima;
	if (nextTanggalSurat > nextTanggalTerima) {
		unprocessableEntity('Tanggal surat tidak boleh melebihi tanggal terima');
	}

	const nextTahun = parseInt(nextTanggalTerima.split('-')[0], 10);
	const nextPenomoranId = data.penomoranId ?? existing.penomoranId;

	if (data.penomoranId !== undefined || data.tanggalTerima !== undefined) {
		await validatePenomoranSuratMasuk({ penomoranId: nextPenomoranId, tahun: nextTahun });
	}

	const { namaPenerima: inputNamaPenerima, ...restData } = data;
	const updateData: Partial<SuratMasukInsert> = { ...restData, tahun: nextTahun, updatedBy: userId };

	if (data.pegawaiId !== undefined) {
		if (data.pegawaiId === null && !inputNamaPenerima) {
			unprocessableEntity('Nama penerima wajib diisi bila pegawai tidak dipilih');
		}
		const snapshot = await resolvePenerimaSnapshot({
			pegawaiId: data.pegawaiId,
			namaPenerima: inputNamaPenerima
		});
		Object.assign(updateData, snapshot);
	} else if (inputNamaPenerima !== undefined && inputNamaPenerima !== null) {
		updateData.namaPenerima = inputNamaPenerima;
	}

	return resolveOrThrow(
		() => updateSuratMasuk({ id, data: updateData, query: { lt: { status: STATUS.LOCKED } } }),
		{ id, dataName: 'Surat Masuk' }
	);
};

export const removeSuratMasuk = async (id: string) => {
	const result = await deleteSuratMasuk({ id, query: { lt: { status: STATUS.LOCKED } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findSuratMasukById({ id }), {
		id,
		dataName: 'Surat Masuk',
		shouldLock: (check) => !!check && check.status >= STATUS.LOCKED,
		lockedMessage: 'Data tidak dapat dihapus karena sudah dikunci.'
	});
};

export const lockSuratMasuk = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratMasukByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Masuk',
			shouldError: (d) => d.status === STATUS.LOCKED,
			errorCode: 'ALREADY_LOCKED',
			errorMessage: 'Surat Masuk sudah dikunci.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Masuk' }
		);

		if (penomoran.tanggalTerakhir && current.tanggalTerima < penomoran.tanggalTerakhir) {
			unprocessableEntity(
				`Tanggal terima (${current.tanggalTerima}) tidak boleh lebih kecil dari tanggal surat terakhir yang dikunci (${penomoran.tanggalTerakhir}).`
			);
		}

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({
					id: current.penomoranId,
					tanggal: current.tanggalTerima,
					client: tx
				}),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Masuk' }
		);

		return resolveOrThrow(
			() =>
				updateSuratMasuk({
					id,
					data: { noUrut: updatedPenomoran.nomorUrut, status: STATUS.LOCKED, updatedBy: userId },
					client: tx
				}),
			{ id, dataName: 'Surat Masuk' }
		);
	});
};

export const unlockSuratMasuk = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratMasukByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Masuk',
			shouldError: (d) => d.status !== STATUS.LOCKED,
			errorCode: 'NOT_LOCKED',
			errorMessage: 'Surat Masuk belum dikunci.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Masuk' }
		);

		if (penomoran.nomorUrut !== current.noUrut) {
			unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap batalkan kunci surat masuk dengan nomor urut terakhir terlebih dahulu.'
			);
		}

		await resolveOrThrow(
			() =>
				updateSuratMasuk({
					id,
					data: { noUrut: 0, status: STATUS.DRAFT, updatedBy: userId },
					client: tx
				}),
			{ id, dataName: 'Surat Masuk' }
		);

		const latestLocked = await findLatestLockedSuratMasukByPenomoran({
			penomoranId: current.penomoranId,
			client: tx
		});

		await resolveOrThrow(
			() =>
				decrementPenomoranNomorUrut({
					id: current.penomoranId,
					tanggalTerakhir: latestLocked?.tanggalTerima ?? null,
					client: tx
				}),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Masuk' }
		);

		return resolveOrThrow(() => findSuratMasukById({ id, client: tx }), {
			id,
			dataName: 'Surat Masuk'
		});
	});
};

export const getSuratMasukAgenda = async (
	options: SuratMasukAgendaQuery
): Promise<{ items: SuratMasukAgendaItem[] }> => {
	const items = await findManySuratMasukAgenda({ options });
	return { items };
};
