import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, resolveOrThrow } from '@core/utils/error';

import type { CreatePresensiPengaturanInput, PresensiPengaturanInsert } from './presensi.model';
import { insertJadwalHarian } from './presensi-jadwal-harian.repository';
import { findMaxTanggalPresensiLogByPengaturanId } from './presensi-log.repository';
import { generatePresensiPegawai } from './presensi-pegawai.service';
import {
	countPresensiPengaturanList,
	deletePresensiPengaturan,
	findOnePresensiPengaturan,
	findOnePresensiPengaturanPegawai,
	findPresensiPengaturanList,
	insertPresensiPengaturan,
	updatePresensiPengaturan
} from './presensi-pengaturan.repository';

export const createPresensiPengaturan = async (
	data: CreatePresensiPengaturanInput,
	sessionUser: SessionUser
) => {
	const { jadwalHarian, ...pengaturanData } = data;
	return await db.transaction(async (tx) => {
		const result = await insertPresensiPengaturan(
			{
				...pengaturanData,
				status: STATUS.DRAFT,
				createdBy: sessionUser.userId,
				updatedBy: sessionUser.userId
			},
			tx
		);

		await generatePresensiPegawai(result.id, data.skpdId, tx);

		if (jadwalHarian && jadwalHarian.length > 0) {
			if (jadwalHarian?.length > 0) {
				const dataJadwal = jadwalHarian.map((j) => {
					let { jamIstirahatMulai, jamIstirahatSelesai, jamMasuk, jamPulang, hari, isLibur } = j;
					if (jamIstirahatMulai === jamIstirahatSelesai) {
						jamIstirahatMulai = null;
						jamIstirahatSelesai = null;
					}
					if (jamMasuk === jamPulang) {
						jamMasuk = '00:00';
						jamPulang = '00:00';
						isLibur = 1;
						jamIstirahatMulai = null;
						jamIstirahatSelesai = null;
					}
					return {
						jamIstirahatMulai,
						jamIstirahatSelesai,
						jamMasuk,
						jamPulang,
						pengaturanId: result.id,
						hari: hari,
						isLibur: isLibur
					};
				});
				await insertJadwalHarian(dataJadwal, tx);
			}
		}
		return result;
	});
};

export const modifyPresensiPengaturan = async (
	id: string,
	data: Partial<CreatePresensiPengaturanInput>,
	sessionUser: SessionUser
) => {
	const { jadwalHarian = [], ...restData } = data;
	const updateData: Partial<PresensiPengaturanInsert> = {
		...restData,
		updatedBy: sessionUser.userId
	};
	const isStatusUpdate = data.status !== undefined;
	return db.transaction(async (tx) => {
		if (isStatusUpdate) {
			const isDeactivate = data.status === STATUS.INACTIVE;
			if (isDeactivate) {
				const tanggalBerakhir = data.tanggalBerakhir!;
				const lastTanggal = await findMaxTanggalPresensiLogByPengaturanId({
					pengaturanId: id,
					client: tx
				});
				if (lastTanggal && tanggalBerakhir <= lastTanggal) {
					updateData.tanggalBerakhir = lastTanggal;
				}
			}
		}
		const updatedPengaturan = await resolveOrThrow(() =>
			updatePresensiPengaturan({ id, data: updateData, client: tx })
		);

		if (jadwalHarian?.length > 0) {
			const dataJadwal = jadwalHarian.map((j) => {
				let { jamIstirahatMulai, jamIstirahatSelesai, jamMasuk, jamPulang, hari, isLibur } = j;
				if (jamIstirahatMulai === jamIstirahatSelesai) {
					jamIstirahatMulai = null;
					jamIstirahatSelesai = null;
				}
				if (jamMasuk === jamPulang) {
					jamMasuk = '00:00';
					jamPulang = '00:00';
					jamIstirahatMulai = null;
					jamIstirahatSelesai = null;
					isLibur = 1;
				}
				return {
					jamIstirahatMulai,
					jamIstirahatSelesai,
					jamMasuk,
					jamPulang,
					pengaturanId: id,
					hari: hari,
					isLibur: isLibur
				};
			});

			await insertJadwalHarian(dataJadwal, tx);
		}

		return updatedPengaturan;
	});
};

interface ListPresensiPengaturanParams {
	limit: number;
	offset: number;
	skpdId?: string;
}

export const getPresensiPengaturanList = async (params: ListPresensiPengaturanParams) => {
	const { limit, offset, skpdId } = params;
	const items = await findPresensiPengaturanList({ limit, offset, skpdId });
	const total = await countPresensiPengaturanList(skpdId);
	return { items, total, limit, offset };
};

export const getPresensiPengaturan = async (id: string) => {
	const pengaturan = await findOnePresensiPengaturan({ id });
	return resolveOrThrow(() => Promise.resolve(pengaturan), { dataName: 'Pengaturan Presensi' });
};

export const getPresensiPengaturanPegawai = async (id: string) => {
	const pengaturan = await findOnePresensiPengaturanPegawai(id);
	return resolveOrThrow(() => Promise.resolve(pengaturan), { dataName: 'Pengaturan Presensi' });
};

export const getPresensiPengaturanBySkpd = async (
	skpdId: string,
	status: number = STATUS.ACTIVE
) => {
	const pengaturan = await findOnePresensiPengaturan({ skpdId, status });
	return resolveOrThrow(() => Promise.resolve(pengaturan), { dataName: 'Pengaturan Presensi' });
};

export const removePresensiPengaturan = async (id: string) => {
	const result = await deletePresensiPengaturan(id, STATUS.DRAFT);
	if (!result) {
		throw new AppError({
			message:
				'Pengaturan presensi tidak ditemukan atau tidak dapat dihapus karena sudah aktif/inactive.',
			errorCode: 'PENGATURAN_NOT_FOUND',
			statusCode: 404
		});
	}
	return { message: 'Pengaturan presensi berhasil dihapus' };
};
