import { randomUUIDv7 } from 'node:crypto';

import { eq } from 'drizzle-orm';

import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { getRoleAccess } from '@core/lib/auth-access';
import { db } from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';

import type { CreateAbsenInput, PresensiAbsenInsert, PresensiAbsenRow } from './presensi.model';
import {
	countAbsen,
	deleteAbsen,
	type FindManyAbsenOptions,
	findAbsenById,
	findDetailAbsenById,
	findManyAbsen,
	insertManyAbsen,
	updateAbsen
} from './presensi-absen.repository';

export type GetAbsenListOptions = Omit<FindManyAbsenOptions, 'filterDate'> & {
	page?: number;
	tanggalMulai?: string;
	tanggalSelesai?: string;
	tanggal?: string;
};

const groupAbsen = <T extends PresensiAbsenRow>(
	rows: T[]
): Omit<T, 'tanggal'> & { tanggal: string[] } => {
	const first = rows[0]!;
	return { ...first, tanggal: rows.map((r) => r.tanggal) };
};

export const getAbsenList = async (options: GetAbsenListOptions, sessionUser: SessionUser) => {
	const { page = 1, limit = 10, tanggalMulai, tanggalSelesai, tanggal, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const filterDate: FindManyAbsenOptions['filterDate'] =
		tanggalMulai && tanggalSelesai
			? { tanggalMulai, tanggalSelesai }
			: tanggal
				? { tanggal }
				: undefined;

	const { hasPermission } = getRoleAccess(sessionUser.role, { presensi_absen: ['list'] });
	const nip = hasPermission ? undefined : sessionUser.username;

	const [absens, total] = await Promise.all([
		findManyAbsen({ options: { ...findOptions, nip, limit, offset, filterDate } }),
		countAbsen({ options: { ...findOptions, nip, filterDate } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: absens,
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

export const getAbsenById = async (id: string, sessionUser: SessionUser) => {
	const rows = await findDetailAbsenById({ id });
	if (!rows || rows.length === 0) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'NOT_FOUND',
			message: `Data Absen dengan id ${id} tidak ditemukan`
		});
	}

	const { hasPermission } = getRoleAccess(sessionUser.role, { presensi_absen: ['get'] });

	if (!hasPermission) {
		const nips = rows.map((r) => r.pegawai?.nip).filter(Boolean);
		const hasAccess = nips.every((nip) => nip === sessionUser.username);
		if (!hasAccess) {
			throw new AppError({
				statusCode: 403,
				errorCode: 'FORBIDDEN',
				message: 'Anda tidak memiliki akses ke data ini.'
			});
		}
	}
	return groupAbsen(rows);
};

export const createAbsen = async (data: CreateAbsenInput, sessionUser: SessionUser) => {
	return db.transaction(async (tx) => {
		const pegawaiData = await resolveOrThrow(
			() => tx.query.pegawai.findFirst({ where: eq(pegawai.id, data.pegawaiId) }),
			{ id: data.pegawaiId, dataName: 'Pegawai' }
		);

		const { hasPermission } = getRoleAccess(sessionUser.role, { presensi_absen: ['create'] });
		const status = hasPermission ? (data.status ?? STATUS.PENDING) : STATUS.PENDING;
		const id = randomUUIDv7();

		const insertData: PresensiAbsenInsert[] = data.tanggal.map((tgl) => ({
			id,
			skpdId: pegawaiData.skpdId,
			pegawaiId: data.pegawaiId,
			tanggal: tgl,
			tipe: data.tipe,
			keterangan: data.keterangan,
			dokumenUrl: data.dokumenUrl,
			status,
			createdBy: sessionUser.userId,
			updatedBy: sessionUser.userId
		}));

		const res = await insertManyAbsen({ data: insertData, client: tx });
		return groupAbsen(res);
	});
};

export const removeAbsen = async (id: string) => {
	const deleted = await deleteAbsen({ options: { id } });
	if (deleted.length > 0) return { deleted: true };

	return validateOrThrow(
		async () => {
			const r = await findAbsenById({ id });
			return r[0];
		},
		{ id, dataName: 'Absen' }
	);
};

export const modifyAbsen = async (
	id: string,
	data: Partial<
		Omit<PresensiAbsenInsert, 'id' | 'createdBy' | 'updatedBy' | 'tanggal'> & { tanggal?: string[] }
	>,
	sessionUser: SessionUser
) => {
	const { tanggal, ...restData } = data;
	const updateData: Partial<PresensiAbsenInsert> = { ...restData, updatedBy: sessionUser.userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	return db.transaction(async (tx) => {
		let updated = await updateAbsen({
			id,
			data: updateData,
			query: isStatusUpdate ? undefined : { lt: { status: STATUS.APPROVED } },
			client: tx
		});
		if (updated.length > 0) {
			if (tanggal && tanggal.length > 0) {
				const oldTanggal = updated.map((r) => r.tanggal);
				const newTanggal = tanggal.filter((tgl) => !oldTanggal.includes(tgl));
				const deleteTanggal = oldTanggal.filter((tgl) => !tanggal.includes(tgl));

				if (newTanggal.length > 0 || deleteTanggal.length > 0) {
					const first = updated[0];
					if (deleteTanggal.length > 0) {
						await deleteAbsen({ options: { id, tanggal: deleteTanggal }, client: tx });
						updated = updated.filter((r) => !deleteTanggal.includes(r.tanggal));
					}

					if (newTanggal.length > 0) {
						const insertData: PresensiAbsenInsert[] = newTanggal.map((tgl) => ({
							id,
							tanggal: tgl,
							skpdId: restData.skpdId ?? first?.skpdId,
							pegawaiId: restData.pegawaiId ?? first?.pegawaiId,
							tipe: restData.tipe ?? first?.tipe,
							keterangan: restData.keterangan ?? first?.keterangan,
							dokumenUrl: restData.dokumenUrl ?? first?.dokumenUrl,
							createdBy: sessionUser.userId,
							updatedBy: sessionUser.userId,
							status: restData.status ?? first?.status
						}));
						const newData = await insertManyAbsen({ data: insertData, client: tx });
						updated.push(...newData);
					}
				}
			}

			return groupAbsen(updated);
		}

		return validateOrThrow(
			async () => {
				const r = await findAbsenById({ id, client: tx });
				return r[0];
			},
			{
				id,
				dataName: 'Absen',
				shouldLock: (check) => !!check && check.status >= STATUS.APPROVED,
				lockedMessage: (check) =>
					`Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat diubah lagi`
			}
		);
	});
};

export interface GetAbsenListByPegawaiOptions {
	bulan?: number;
	tahun?: number;
}

export const getAbsenListByPegawai = async (
	options: GetAbsenListByPegawaiOptions,
	sessionUser: SessionUser
) => {
	const { bulan, tahun } = options;
	const currentYear = new Date().getFullYear();
	let tanggalMulai = `${currentYear}-01-01`;
	let tanggalSelesai = `${currentYear}-12-31`;

	if (tahun) {
		if (bulan) {
			const lastDay = new Date(tahun, bulan, 0).getDate();
			const mStr = String(bulan).padStart(2, '0');
			tanggalMulai = `${tahun}-${mStr}-01`;
			tanggalSelesai = `${tahun}-${mStr}-${String(lastDay).padStart(2, '0')}`;
		} else {
			tanggalMulai = `${tahun}-01-01`;
			tanggalSelesai = `${tahun}-12-31`;
		}
	} else if (bulan) {
		const lastDay = new Date(currentYear, bulan, 0).getDate();
		const mStr = String(bulan).padStart(2, '0');
		tanggalMulai = `${currentYear}-${mStr}-01`;
		tanggalSelesai = `${currentYear}-${mStr}-${String(lastDay).padStart(2, '0')}`;
	}

	const filterDate = { tanggalMulai, tanggalSelesai };
	const nip = sessionUser.username;

	const absens = await findManyAbsen({ options: { nip, filterDate } });

	return { items: absens };
};
