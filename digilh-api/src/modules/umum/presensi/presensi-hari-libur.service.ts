import { randomUUIDv7 } from 'node:crypto';

import { db } from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, validateOrThrow } from '@core/utils/error';

import type {
	CreateHariLiburInput,
	PresensiHariLiburInsert,
	PresensiHariLiburRow
} from './presensi.model';
import {
	countHariLibur,
	deleteHariLibur,
	type FindManyHariLiburOptions,
	findHariLiburById,
	findManyHariLibur,
	insertManyHariLibur,
	updateHariLibur
} from './presensi-hari-libur.repository';

export type GetHariLiburListOptions = FindManyHariLiburOptions & { page?: number; tahun?: number };

const groupHariLibur = (rows: PresensiHariLiburRow[]) => {
	const first = rows[0]!;
	return {
		id: first.id,
		tanggal: rows.map((r) => r.tanggal),
		nama: first.nama,
		tipe: first.tipe,
		keterangan: first.keterangan,
		dokumenUrl: first.dokumenUrl,
		createdAt: first.createdAt,
		updatedAt: first.updatedAt,
		createdBy: first.createdBy,
		updatedBy: first.updatedBy
	};
};

export const getHariLiburList = async (options: GetHariLiburListOptions) => {
	const { page = 1, limit = 10, tanggalMulai, tanggalSelesai, tahun, ...findOptions } = options;
	const currentPage = Math.max(1, page || 1);
	if (tahun) {
		const tanggalAwal = new Date(tahun, 0, 1).toISOString().split('T')[0];
		const tanggalAkhir = new Date(tahun, 11, 31).toISOString().split('T')[0];
		const items = await findManyHariLibur({
			options: { ...findOptions, tanggalMulai: tanggalAwal, tanggalSelesai: tanggalAkhir }
		});
		return {
			items,
			meta: {
				total: items.length,
				limit: items.length,
				currentPage: 1,
				nextPage: null,
				prevPage: null,
				totalPages: 1
			}
		};
	}
	const offset = (currentPage - 1) * limit;

	const [hariLiburs, total] = await Promise.all([
		findManyHariLibur({ options: { ...findOptions, limit, offset, tanggalMulai, tanggalSelesai } }),
		countHariLibur({ options: { ...findOptions, tanggalMulai, tanggalSelesai } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: hariLiburs,
		meta: {
			total,
			totalPages,
			currentPage,
			nextPage: currentPage < totalPages ? currentPage + 1 : null,
			prevPage: currentPage > 1 ? currentPage - 1 : null,
			limit
		}
	};
};

export const getHariLiburById = async (id: string) => {
	const rows = await findHariLiburById({ id });
	if (rows.length === 0) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'NOT_FOUND',
			message: `Data Hari libur dengan id ${id} tidak ditemukan`
		});
	}
	return groupHariLibur(rows);
};

export const createHariLibur = async (data: CreateHariLiburInput, sessionUser: SessionUser) => {
	return db.transaction(async (tx) => {
		const id = randomUUIDv7();
		const insertData: PresensiHariLiburInsert[] = data.tanggal.map((tgl) => ({
			id,
			tanggal: tgl,
			nama: data.nama,
			tipe: data.tipe,
			keterangan: data.keterangan,
			dokumenUrl: data.dokumenUrl,
			createdBy: sessionUser.userId,
			updatedBy: sessionUser.userId
		}));
		const res = await insertManyHariLibur({ data: insertData, client: tx });
		return groupHariLibur(res);
	});
};

export const modifyHariLibur = async (
	id: string,
	data: Partial<
		Omit<PresensiHariLiburInsert, 'id' | 'createdBy' | 'updatedBy' | 'tanggal'> & {
			tanggal?: string[];
		}
	>,
	sessionUser: SessionUser
) => {
	const { tanggal, ...restData } = data;
	const updateData = { ...restData, updatedBy: sessionUser.userId };

	return db.transaction(async (tx) => {
		let updated = await updateHariLibur({ id, data: updateData, client: tx });

		if (updated.length > 0) {
			if (tanggal && tanggal.length > 0) {
				const oldTanggal = updated.map((r) => r.tanggal);
				const newTanggal = tanggal.filter((tgl) => !oldTanggal.includes(tgl));
				const deleteTanggal = oldTanggal.filter((tgl) => !tanggal.includes(tgl));

				if (newTanggal.length > 0 || deleteTanggal.length > 0) {
					const first = updated[0];
					if (deleteTanggal.length > 0) {
						await deleteHariLibur({ id, client: tx, tanggal: deleteTanggal });
						updated = updated.filter((r) => !deleteTanggal.includes(r.tanggal));
					}
					if (newTanggal.length > 0) {
						const insertData: PresensiHariLiburInsert[] = newTanggal.map((tgl) => ({
							id,
							tanggal: tgl,
							nama: restData.nama ?? first?.nama,
							tipe: restData.tipe ?? first?.tipe,
							keterangan: restData.keterangan ?? first?.keterangan,
							dokumenUrl: restData.dokumenUrl ?? first?.dokumenUrl,
							createdBy: sessionUser.userId,
							updatedBy: sessionUser.userId
						}));
						const newData = await insertManyHariLibur({ data: insertData, client: tx });
						updated.push(...newData);
					}
				}
			}

			return groupHariLibur(updated);
		}

		return validateOrThrow(
			async () => {
				const r = await findHariLiburById({ id, client: tx });
				return r[0];
			},
			{ id, dataName: 'Hari libur' }
		);
	});
};

export const removeHariLibur = async (id: string) => {
	const deleted = await deleteHariLibur({ id });
	if (deleted.length > 0) return { deleted: true };

	return validateOrThrow(
		async () => {
			const r = await findHariLiburById({ id });
			return r[0];
		},
		{ id, dataName: 'Hari libur' }
	);
};
