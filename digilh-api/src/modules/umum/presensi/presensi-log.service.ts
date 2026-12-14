import { and, eq, inArray } from 'drizzle-orm';

import { db } from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { pegawai as pegawaiTable } from '@modules/umum/pegawai/pegawai.schema';
import { STATUS, STATUS_LABEL } from '@/core/constants/status';
import { getRoleAccess } from '@/core/lib/auth-access';
import { verifyPayloadSignature } from '@/core/lib/cripto';
import { calculateHaversineDistance } from '@/core/utils/coordinates';
import { apikey } from '@/modules/schema';

import type { CreatePresensiLogInput, PresensiLogInsert } from './presensi.model';
import { presensiAbsen } from './presensi.schema';
import {
	countManyPresensiLog,
	deletePresensiLog,
	type FindManyPresensiLogOptions,
	findManyPresensiLog,
	findPresensiLogById,
	insertPresensiLogs,
	updatePresensiLogVerifikasi
} from './presensi-log.repository';
import {
	findPresensiPengaturanByIds,
	findPresensiPengaturanList
} from './presensi-pengaturan.repository';

export interface VerificationInput {
	status: number;
	alasanPenolakan?: string | null;
}

export const createPresensiLogs = async (
	data: CreatePresensiLogInput,
	rawJson: unknown,
	sessionUser: SessionUser
) => {
	const { logs, signature, apiKeyId } = data;
	const key = await db.query.apikey.findFirst({
		where: eq(apikey.id, apiKeyId),
		columns: { metadata: true }
	});
	if (!key?.metadata) {
		throw new AppError({
			message: 'API Key tidak ditemukan.',
			errorCode: 'API_KEY_NOT_FOUND',
			statusCode: 422
		});
	}
	const publicKey: string | undefined = JSON.parse(key.metadata).publicKey;
	const isValid = verifyPayloadSignature({ payload: rawJson ?? logs, signature, publicKey });
	if (!isValid) {
		throw new AppError({
			message: 'Payload signature tidak valid.',
			errorCode: 'INVALID_SIGNATURE',
			statusCode: 422
		});
	}

	if (logs.length === 0) {
		return { synced: [], unSyncedIds: [] };
	}

	const pengaturanIds = new Set(logs.map((l) => l.pengaturanId));

	return db.transaction(async (tx) => {
		const insertData: PresensiLogInsert[] = [];
		const unSyncedIds: string[] = [];

		const dbPegawai = await tx.query.pegawai.findFirst({
			where: eq(pegawaiTable.nip, sessionUser.username!),
			columns: { id: true, skpdId: true }
		});

		if (!dbPegawai) {
			return { synced: [], unSyncedIds: [] };
		}
		const currentPegawaiId = dbPegawai.id;
		const pengaturanByIds = await findPresensiPengaturanByIds([...pengaturanIds], tx);
		const logsDontHavePengaturanId = logs
			.filter(
				(l) =>
					l.pegawaiId === currentPegawaiId &&
					pengaturanByIds.some(
						(p) => p.tanggalMulai <= l.tanggal && (!p.tanggalBerakhir || p.tanggalBerakhir >= l.tanggal)
					)
			)
			?.sort((a, b) => a.tanggal.localeCompare(b.tanggal))
			?.map((l) => l.tanggal);
		const startDate = logsDontHavePengaturanId?.[0];
		const endDate = logsDontHavePengaturanId?.[logsDontHavePengaturanId.length - 1];
		const pengaturanByDates = await findPresensiPengaturanList({
			client: tx,
			skpdId: dbPegawai.skpdId,
			tanggal: [startDate, endDate].filter(Boolean)
		});
		const pengaturanList = [...pengaturanByIds, ...pengaturanByDates].sort((a, b) =>
			a.tanggalMulai.localeCompare(b.tanggalMulai)
		);
		const pengaturanMap = new Map(pengaturanList.map((p) => [p.id, p]));

		const uniqueDates = [...new Set(logs.map((l) => l.tanggal))];
		let absenList: { tanggal: string }[] = [];
		if (uniqueDates.length > 0) {
			absenList = await tx.query.presensiAbsen.findMany({
				where: and(
					eq(presensiAbsen.pegawaiId, currentPegawaiId),
					inArray(presensiAbsen.tanggal, uniqueDates)
				),
				columns: { tanggal: true }
			});
		}
		const absenSet = new Set(absenList.map((k) => k.tanggal));

		for (const log of logs) {
			let currentPengaturan = pengaturanMap.get(log.pengaturanId);
			if (log.pegawaiId !== currentPegawaiId) {
				continue;
			}

			const logDateStr = log.tanggal;

			if (absenSet.has(logDateStr)) {
				unSyncedIds.push(log.id);
				continue;
			}

			let isDateValid = !!currentPengaturan;
			if (currentPengaturan) {
				if (currentPengaturan?.tanggalMulai > logDateStr) isDateValid = false;
				const maxTanggal = currentPengaturan?.tanggalBerakhir;
				if (maxTanggal && maxTanggal < logDateStr) isDateValid = false;
			}

			if (!isDateValid) {
				const resolvedPengaturan = pengaturanList.find((p) => {
					const maxTanggal = p.tanggalBerakhir;
					return p.tanggalMulai <= logDateStr && (!maxTanggal || maxTanggal >= logDateStr);
				});
				currentPengaturan = resolvedPengaturan || currentPengaturan;
				log.pengaturanId = resolvedPengaturan?.id || log.pengaturanId;
			}

			if (!currentPengaturan) continue;
			const distance = calculateHaversineDistance(
				{ latitude: currentPengaturan.latitude, longitude: currentPengaturan.longitude },
				{ latitude: log.latitude, longitude: log.longitude }
			);
			const isOutsideRadius = distance > Number(currentPengaturan.radius) ? 1 : 0;

			const status = isOutsideRadius ? STATUS.PENDING : STATUS.APPROVED;
			const formattedDistance =
				distance >= 1000 ? `${(distance / 1000).toFixed(2)} km` : `${Math.round(distance)} meter`;
			const keterangan = isOutsideRadius ? `Presensi luar radius ${formattedDistance}` : null;

			const currentData: PresensiLogInsert = {
				id: log.id,
				pegawaiId: log.pegawaiId,
				tanggal: log.tanggal,
				tipe: log.tipe,
				waktu: log.waktu,
				latitude: log.latitude,
				longitude: log.longitude,
				fotoUrl: log.fotoUrl,
				keterangan: keterangan,
				deviceId: log.deviceId,
				isLuarRadius: isOutsideRadius,
				pengaturanId: currentPengaturan.id,
				verifikatorId: isOutsideRadius ? null : sessionUser.userId,
				waktuVerifikasi: isOutsideRadius ? null : new Date(),
				status: status
			};
			insertData.push(currentData);
		}

		if (!insertData.length) return { synced: [], unSyncedIds };

		const result = await insertPresensiLogs(insertData, tx);
		return { synced: result, unSyncedIds };
	});
};

export const verifyPresensiLog = async (
	id: string,
	data: VerificationInput,
	sessionUser: SessionUser
) => {
	const result = await updatePresensiLogVerifikasi(id, {
		status: data.status,
		verifikatorId: sessionUser.userId,
		waktuVerifikasi: new Date(),
		alasanPenolakan: data.status === STATUS.REJECTED ? data.alasanPenolakan : null,
		syncAt: null
	});
	if (!result) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'NOT_FOUND',
			message: `Log Presensi dengan id ${id} tidak ditemukan.`
		});
	}
	return result;
};

export const revokePresensiLogVerification = async (id: string) => {
	const status = STATUS.PENDING;
	const result = await updatePresensiLogVerifikasi(id, {
		status,
		verifikatorId: null,
		waktuVerifikasi: null,
		alasanPenolakan: null,
		syncAt: null
	});
	if (!result) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'NOT_FOUND',
			message: `Log Presensi dengan id ${id} tidak ditemukan.`
		});
	}
	return result;
};

type GetPresensiLogListOptions = Omit<FindManyPresensiLogOptions, 'filterDate'> & {
	tanggalMulai?: string;
	tanggalSelesai?: string;
	tanggal?: string;
	limit?: number;
	page?: number;
};

export const getPresensiLogList = async (
	options: GetPresensiLogListOptions,
	sessionUser: SessionUser
) => {
	const { tanggalMulai, tanggalSelesai, tanggal, ...restOptions } = options;
	let filterDate: FindManyPresensiLogOptions['filterDate'] = {
		tanggal: new Date().toLocaleDateString('sv-SE')
	};
	if (tanggalMulai && tanggalSelesai) {
		filterDate =
			tanggalMulai === tanggalSelesai ? { tanggal: tanggalMulai } : { tanggalMulai, tanggalSelesai };
	} else if (tanggal) {
		filterDate = { tanggal };
	}
	const { page = 1, limit = 10000 } = options;
	const { hasPermission } = getRoleAccess(sessionUser.role, { presensi_log: ['list'] });
	const total = await countManyPresensiLog({
		...restOptions,
		filterDate,
		nip: hasPermission ? undefined : sessionUser.username
	});
	const items = await findManyPresensiLog({
		...restOptions,
		filterDate,
		nip: hasPermission ? undefined : sessionUser.username,
		limit,
		offset: (page - 1) * limit
	});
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

export const getPresensiLogById = async (id: string, sessionUser: SessionUser) => {
	const { hasPermission } = getRoleAccess(sessionUser.role, { presensi_log: ['get'] });
	return resolveOrThrow(() => findPresensiLogById({ id }), {
		dataName: 'Log presensi',
		shouldError: (data) => !hasPermission && data?.pegawai.nip !== sessionUser.username,
		errorMessage: 'Anda tidak memiliki akses.',
		errorCode: 'FORBIDDEN',
		errorStatusCode: 403
	});
};

export const removePresensiLog = async (id: string) => {
	const result = await deletePresensiLog({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findPresensiLogById({ id, withRelation: false }), {
		dataName: 'Log Presensi',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
