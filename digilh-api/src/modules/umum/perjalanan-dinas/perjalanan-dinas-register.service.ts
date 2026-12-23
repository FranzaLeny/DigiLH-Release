import { randomUUIDv7 } from 'node:crypto';

import { STATUS } from '@core/constants/status';
import { getRoleAccess } from '@core/lib/auth-access';
import db, { type DbTransaction } from '@core/lib/db';
import type { SessionUser } from '@core/lib/hono/types';
import { forbidden, resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import type { PerjalananDinasInsert } from '@modules/schema';
import {
	decrementPenomoranNomorUrut,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import {
	formatTemplatePenomoran,
	resolveTemplatePenomoran
} from '@modules/umum/penomoran/penomoran.service';
import { deleteAbsen, insertManyAbsen } from '@modules/umum/presensi/presensi-absen.repository';
import { formatDate } from '@/core/utils/date';

import {
	findLatestPerjalananDinasByPenomoran,
	findLatestPerjalananDinasBySpdPenomoran,
	findManyPelaksana,
	findManyPerjalananDinasRegister,
	findPelaksanaByPerjalananDinasId,
	findPerjalananDinasById,
	findPerjalananDinasByIdForUpdate,
	updatePerjalananDinas
} from './perjalanan-dinas.repository';

type PerjalananDinasForUpdate = NonNullable<
	Awaited<ReturnType<typeof findPerjalananDinasByIdForUpdate>>
>;

const checkOverlap = async (id: string, current: PerjalananDinasForUpdate, tx: DbTransaction) => {
	const pelaksana = await findPelaksanaByPerjalananDinasId({ perjalananDinasId: id, client: tx });
	const pegawaiIds = pelaksana.map((p) => p.pegawaiId).filter((id): id is string => !!id);

	if (pegawaiIds.length > 0) {
		const overlaps = await findManyPelaksana({
			pegawaiIds,
			tanggalBerangkat: current.tanggalBerangkat,
			tanggalPulang: current.tanggalPulang,
			excludeId: id,
			client: tx,
			or: { status: STATUS.REGISTERED, spdStatus: STATUS.REGISTERED }
		});
		if (overlaps.length > 0) {
			const first = overlaps[0];
			return unprocessableEntity(
				`Pegawai ${first.nama} memiliki perjalanan dinas lain yang bersinggungan (${first.maksudPd}: ${first.tanggalBerangkat} s/d ${first.tanggalPulang}).`
			);
		}
	}
};

const generateDateRange = (start: string, end: string): string[] => {
	const dates: string[] = [];
	const current = new Date(`${start}T00:00:00Z`);
	const last = new Date(`${end}T00:00:00Z`);

	while (current <= last) {
		dates.push(current.toISOString().split('T')[0]);
		current.setUTCDate(current.getUTCDate() + 1);
	}

	return dates;
};

const insertAbsenTugas = async (
	current: PerjalananDinasForUpdate,
	pelaksanaIds: string[],
	userId: string,
	tx: DbTransaction
) => {
	const dateList = generateDateRange(current.tanggalBerangkat, current.tanggalPulang);
	if (pelaksanaIds.length === 0 || dateList.length === 0) return;

	// ID menunjukkan kelompok presensi absen tugas, sedangkan keunikan data diatur oleh composite PK (pegawaiId, tanggal)
	const id = randomUUIDv7();
	const insertData = pelaksanaIds.flatMap((pegawaiId) =>
		dateList.map((tgl) => ({
			id,
			skpdId: current.skpdId,
			pegawaiId,
			tanggal: tgl,
			tipe: 'tugas' as const,
			status: STATUS.APPROVED,
			keterangan: `Tugas Dinas: ${current.maksudPd}`,
			createdBy: userId,
			updatedBy: userId
		}))
	);

	await insertManyAbsen({ data: insertData, onConflict: 'do-nothing', client: tx });
};

const deleteAbsenTugas = async (
	current: PerjalananDinasForUpdate,
	pelaksanaIds: string[],
	tx: DbTransaction
) => {
	if (pelaksanaIds.length === 0) return;

	await deleteAbsen({
		options: {
			pegawaiIds: pelaksanaIds,
			tanggalMulai: current.tanggalBerangkat,
			tanggalSelesai: current.tanggalPulang,
			tipe: 'tugas'
		},
		client: tx
	});
};

const registerSt = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.status === STATUS.REGISTERED) {
		return unprocessableEntity('Surat Tugas sudah diregister.', 'ALREADY_REGISTERED');
	}

	await checkOverlap(id, current, tx);

	const penomoran = await resolveOrThrow(
		() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
		{ id: current.penomoranId, dataName: 'Penomoran Surat Tugas' }
	);

	const registerDate = current.tanggal;

	if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
		return unprocessableEntity(
			`Maaf anda terlambat mendaftarkan surat tugas ini, surat tugas pada tanggal ${formatDate(
				penomoran.tanggalTerakhir
			)} sudah terdaftar.`
		);
	}

	const detail = await findPerjalananDinasById({ id, client: tx });
	const resolvedTemplate = resolveTemplatePenomoran({
		documentTemplate: current.noTemplate,
		penomoranTemplate: penomoran.template,
		context: {
			tanggal: registerDate,
			klasifikasiKode: detail?.klasifikasi?.kode,
			kode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			sifat: 'B'
		}
	});

	const updatedPenomoran = await resolveOrThrow(
		() => incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: registerDate, client: tx }),
		{ id: current.penomoranId, dataName: 'Penomoran Surat Tugas' }
	);

	const updateData: Partial<PerjalananDinasInsert> = {
		noTemplate: resolvedTemplate,
		noUrut: updatedPenomoran.nomorUrut,
		status: STATUS.REGISTERED,
		tanggal: registerDate,
		updatedBy: userId
	};

	await resolveOrThrow(() => updatePerjalananDinas({ id, data: updateData, client: tx }), {
		id,
		dataName: 'Perjalanan Dinas'
	});

	const pelaksana = await findPelaksanaByPerjalananDinasId({ perjalananDinasId: id, client: tx });
	const pegawaiIds = pelaksana.map((p) => p.pegawaiId).filter((id): id is string => !!id);
	await insertAbsenTugas(current, pegawaiIds, userId, tx);
};

const revokeSt = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.status !== STATUS.REGISTERED) {
		return unprocessableEntity('Perjalanan Dinas (ST) belum diregister.', 'NOT_REGISTERED');
	}

	const pelaksana = await findPelaksanaByPerjalananDinasId({ perjalananDinasId: id, client: tx });
	const pegawaiIds = pelaksana.map((p) => p.pegawaiId).filter((id): id is string => !!id);
	await deleteAbsenTugas(current, pegawaiIds, tx);

	const penomoran = await resolveOrThrow(
		() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
		{ id: current.penomoranId, dataName: 'Penomoran Surat Tugas' }
	);

	if (penomoran.nomorUrut !== current.noUrut) {
		return unprocessableEntity(
			'Nomor urut tidak sesuai dengan penomoran terakhir. Harap unregister surat tugas dengan nomor urut terakhir terlebih dahulu.'
		);
	}

	const updateData: Partial<PerjalananDinasInsert> = {
		noUrut: 0,
		status: STATUS.PENDING,
		updatedBy: userId
	};

	await resolveOrThrow(() => updatePerjalananDinas({ id, data: updateData, client: tx }), {
		id,
		dataName: 'Perjalanan Dinas'
	});

	const latestPd = await findLatestPerjalananDinasByPenomoran({
		penomoranId: current.penomoranId,
		client: tx
	});

	await resolveOrThrow(
		() =>
			decrementPenomoranNomorUrut({
				id: current.penomoranId,
				tanggalTerakhir: latestPd?.tanggal ?? null,
				client: tx
			}),
		{ id: current.penomoranId, dataName: 'Penomoran Surat Tugas' }
	);
};

const registerSpd = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.spdStatus === STATUS.REGISTERED) {
		return unprocessableEntity('SPD sudah diregister.', 'ALREADY_REGISTERED');
	}
	if (!current.withSpd) {
		return unprocessableEntity('Perjalanan Dinas tidak memiliki SPD.', 'NOT_HAVE_SPD');
	}
	if (!current.spdPenomoranId) {
		return unprocessableEntity('Penomoran SPD belum diatur.', 'SPD_PENOMORAN_NOT_FOUND');
	}

	await checkOverlap(id, current, tx);

	const spdPenomoranId = current.spdPenomoranId;
	const penomoran = await resolveOrThrow(
		() => findPenomoranByIdForUpdate({ id: spdPenomoranId, client: tx }),
		{ id: spdPenomoranId, dataName: 'Penomoran SPD' }
	);

	const registerDate = current.spdTanggal || current.tanggal;

	if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
		return unprocessableEntity(
			`Maaf anda terlambat mendaftarkan surat SPD ini, surat SPD pada tanggal ${formatDate(
				penomoran.tanggalTerakhir
			)} sudah terdaftar.`
		);
	}

	const detail = await findPerjalananDinasById({ id, client: tx });
	const resolvedTemplate = resolveTemplatePenomoran({
		documentTemplate: current.spdNoTemplate,
		penomoranTemplate: penomoran.template,
		context: {
			tanggal: registerDate,
			klasifikasiKode: detail?.spdKlasifikasi?.kode || detail?.klasifikasi?.kode,
			kode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			sifat: 'B'
		}
	});

	const updatedPenomoran = await resolveOrThrow(
		() => incrementPenomoranNomorUrut({ id: spdPenomoranId, tanggal: registerDate, client: tx }),
		{ id: spdPenomoranId, dataName: 'Penomoran SPD' }
	);

	const updateData: Partial<PerjalananDinasInsert> = {
		spdNoTemplate: resolvedTemplate,
		spdNoUrut: updatedPenomoran.nomorUrut,
		spdStatus: STATUS.REGISTERED,
		spdTanggal: registerDate,
		updatedBy: userId
	};

	await resolveOrThrow(() => updatePerjalananDinas({ id, data: updateData, client: tx }), {
		id,
		dataName: 'Perjalanan Dinas'
	});
};

const revokeSpd = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (!current.withSpd) {
		return unprocessableEntity('Perjalanan Dinas tidak memiliki SPD.', 'NOT_HAVE_SPD');
	}
	if (current.spdStatus !== STATUS.REGISTERED || !current.spdPenomoranId) {
		return unprocessableEntity('Perjalanan Dinas (SPD) belum diregister.', 'NOT_REGISTERED');
	}

	const spdPenomoranId = current.spdPenomoranId;
	const penomoran = await resolveOrThrow(
		() => findPenomoranByIdForUpdate({ id: spdPenomoranId, client: tx }),
		{ id: spdPenomoranId, dataName: 'Penomoran SPD' }
	);

	if (penomoran.nomorUrut !== current.spdNoUrut) {
		return unprocessableEntity(
			'Nomor urut tidak sesuai dengan penomoran terakhir. Harap unregister SPD dengan nomor urut terakhir terlebih dahulu.'
		);
	}

	const updateData: Partial<PerjalananDinasInsert> = {
		spdNoUrut: 0,
		spdStatus: STATUS.PENDING,
		updatedBy: userId
	};

	await resolveOrThrow(() => updatePerjalananDinas({ id, data: updateData, client: tx }), {
		id,
		dataName: 'Perjalanan Dinas'
	});

	const latestPd = await findLatestPerjalananDinasBySpdPenomoran({
		penomoranId: spdPenomoranId,
		client: tx
	});

	await resolveOrThrow(
		() =>
			decrementPenomoranNomorUrut({
				id: spdPenomoranId,
				tanggalTerakhir: latestPd?.spdTanggal ?? null,
				client: tx
			}),
		{ id: spdPenomoranId, dataName: 'Penomoran SPD' }
	);
};

export const registerPerjalananDinas = async (
	id: string,
	data: { documentType?: 'st' | 'spd'; action?: 'register' | 'unregister' },
	userId: string
) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findPerjalananDinasByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Perjalanan Dinas'
		});

		const { documentType, action = 'register' } = data;

		if (action === 'register') {
			if (documentType === 'st') {
				await registerSt(id, current, userId, tx);
			} else if (documentType === 'spd') {
				await registerSpd(id, current, userId, tx);
			} else {
				if (current.withSpd) {
					const tanggalSt = current.tanggal;
					const tanggalSpd = current.spdTanggal || current.tanggal;

					if (tanggalSpd > tanggalSt) {
						await registerSt(id, current, userId, tx);
						await registerSpd(id, current, userId, tx);
					} else {
						await registerSpd(id, current, userId, tx);
						await registerSt(id, current, userId, tx);
					}
				} else {
					await registerSt(id, current, userId, tx);
				}
			}
		} else {
			if (documentType === 'st') {
				await revokeSt(id, current, userId, tx);
			} else if (documentType === 'spd') {
				await revokeSpd(id, current, userId, tx);
			} else {
				if (current.withSpd) {
					const noUrutSt = current.noUrut || 0;
					const noUrutSpd = current.spdNoUrut || 0;
					if (noUrutSpd > noUrutSt) {
						await revokeSpd(id, current, userId, tx);
						await revokeSt(id, current, userId, tx);
					} else {
						await revokeSt(id, current, userId, tx);
						await revokeSpd(id, current, userId, tx);
					}
				} else {
					await revokeSt(id, current, userId, tx);
				}
			}
		}

		return resolveOrThrow(() => findPerjalananDinasById({ id, client: tx }), {
			id,
			dataName: 'Perjalanan Dinas'
		});
	});
};

const validatePenomoranTanggalTerakhir = async (params: {
	penomoranId: string;
	registerDate: string;
	docLabel: string;
	actionLabel: string;
	tx: DbTransaction;
}) => {
	const { penomoranId, registerDate, docLabel, actionLabel, tx } = params;
	const penomoran = await resolveOrThrow(
		() => findPenomoranByIdForUpdate({ id: penomoranId, client: tx }),
		{ id: penomoranId, dataName: `Penomoran ${docLabel}` }
	);

	if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
		return unprocessableEntity(
			`Maaf tanggal ${docLabel} tidak dapat di-${actionLabel}, ${docLabel} pada tanggal ${formatDate(
				penomoran.tanggalTerakhir
			)} sudah terdaftar.`
		);
	}
};

const proposeSt = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.status === STATUS.REGISTERED) {
		return unprocessableEntity('Surat Tugas sudah diregister.', 'ALREADY_REGISTERED');
	}
	if (current.status === STATUS.PENDING) {
		return unprocessableEntity('Surat Tugas sudah dalam status pengajuan.', 'ALREADY_PENDING');
	}

	await checkOverlap(id, current, tx);
	await validatePenomoranTanggalTerakhir({
		penomoranId: current.penomoranId,
		registerDate: current.tanggal,
		docLabel: 'Surat Tugas',
		actionLabel: 'ajukan',
		tx
	});

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({ id, data: { status: STATUS.PENDING, updatedBy: userId }, client: tx }),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

const proposeSpd = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (!current.withSpd) {
		return unprocessableEntity('Perjalanan Dinas tidak memiliki SPD.', 'NOT_HAVE_SPD');
	}
	if (!current.spdPenomoranId) {
		return unprocessableEntity('Penomoran SPD belum diatur.', 'SPD_PENOMORAN_NOT_FOUND');
	}
	if (current.spdStatus === STATUS.REGISTERED) {
		return unprocessableEntity('SPD sudah diregister.', 'ALREADY_REGISTERED');
	}
	if (current.spdStatus === STATUS.PENDING) {
		return unprocessableEntity('SPD sudah dalam status pengajuan.', 'ALREADY_PENDING');
	}

	await checkOverlap(id, current, tx);
	await validatePenomoranTanggalTerakhir({
		penomoranId: current.spdPenomoranId,
		registerDate: current.spdTanggal || current.tanggal,
		docLabel: 'SPD',
		actionLabel: 'ajukan',
		tx
	});

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({
				id,
				data: { spdStatus: STATUS.PENDING, updatedBy: userId },
				client: tx
			}),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

const cancelProposeSt = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.status !== STATUS.PENDING) {
		return unprocessableEntity(
			'Pengajuan Surat Tugas tidak dalam status menunggu verifikasi.',
			'NOT_PENDING'
		);
	}

	await validatePenomoranTanggalTerakhir({
		penomoranId: current.penomoranId,
		registerDate: current.tanggal,
		docLabel: 'Surat Tugas',
		actionLabel: 'batalkan pengajuan',
		tx
	});

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({ id, data: { status: STATUS.DRAFT, updatedBy: userId }, client: tx }),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

const cancelProposeSpd = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (!current.withSpd) {
		return unprocessableEntity('Perjalanan Dinas tidak memiliki SPD.', 'NOT_HAVE_SPD');
	}
	if (!current.spdPenomoranId) {
		return unprocessableEntity('Penomoran SPD belum diatur.', 'SPD_PENOMORAN_NOT_FOUND');
	}
	if (current.spdStatus !== STATUS.PENDING) {
		return unprocessableEntity(
			'Pengajuan SPD tidak dalam status menunggu verifikasi.',
			'NOT_PENDING'
		);
	}

	await validatePenomoranTanggalTerakhir({
		penomoranId: current.spdPenomoranId,
		registerDate: current.spdTanggal || current.tanggal,
		docLabel: 'SPD',
		actionLabel: 'batalkan pengajuan',
		tx
	});

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({ id, data: { spdStatus: STATUS.DRAFT, updatedBy: userId }, client: tx }),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

const rejectSt = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (current.status !== STATUS.PENDING) {
		return unprocessableEntity(
			'Pengajuan Surat Tugas tidak dalam status menunggu verifikasi.',
			'NOT_PENDING'
		);
	}

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({ id, data: { status: STATUS.REJECTED, updatedBy: userId }, client: tx }),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

const rejectSpd = async (
	id: string,
	current: PerjalananDinasForUpdate,
	userId: string,
	tx: DbTransaction
) => {
	if (!current.withSpd) {
		return unprocessableEntity('Perjalanan Dinas tidak memiliki SPD.', 'NOT_HAVE_SPD');
	}
	if (current.spdStatus !== STATUS.PENDING) {
		return unprocessableEntity(
			'Pengajuan SPD tidak dalam status menunggu verifikasi.',
			'NOT_PENDING'
		);
	}

	await resolveOrThrow(
		() =>
			updatePerjalananDinas({
				id,
				data: { spdStatus: STATUS.REJECTED, updatedBy: userId },
				client: tx
			}),
		{ id, dataName: 'Perjalanan Dinas' }
	);
};

export const proposePerjalananDinas = async (
	id: string,
	data: { documentType?: 'st' | 'spd'; action?: 'propose' | 'cancel' | 'reject' },
	session: SessionUser
) => {
	const { documentType, action = 'propose' } = data;
	const canRegister = getRoleAccess(session.role, { perjalanan_dinas: ['register'] }).hasPermission;

	if (action === 'reject' && !canRegister) {
		return forbidden();
	}

	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findPerjalananDinasByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Perjalanan Dinas'
		});

		if (
			(action === 'propose' || action === 'cancel') &&
			session.role !== 'admin' &&
			current.createdBy !== session.userId
		) {
			return forbidden();
		}

		const handlers = {
			propose: { st: proposeSt, spd: proposeSpd },
			cancel: { st: cancelProposeSt, spd: cancelProposeSpd },
			reject: { st: rejectSt, spd: rejectSpd }
		} as const;

		const target = handlers[action];

		if (documentType === 'st') {
			await target.st(id, current, session.userId, tx);
		} else if (documentType === 'spd') {
			await target.spd(id, current, session.userId, tx);
		} else {
			await target.st(id, current, session.userId, tx);
			if (current.withSpd) {
				await target.spd(id, current, session.userId, tx);
			}
		}

		return resolveOrThrow(() => findPerjalananDinasById({ id, client: tx }), {
			id,
			dataName: 'Perjalanan Dinas'
		});
	});
};

export interface GetPerjalananDinasRegisterOptions {
	skpdId: string;
	tahun: number;
	nomorUrut?: number;
}

export const getPerjalananDinasRegister = async (options: GetPerjalananDinasRegisterOptions) => {
	const { skpdId, tahun, nomorUrut } = options;

	const rows = await findManyPerjalananDinasRegister({ options: { skpdId, tahun, nomorUrut } });

	const entries: {
		id: string;
		noUrut: number;
		spdNoUrut: number;
		noTemplate: string | null;
		spdNoTemplate: string | null;
		klasifikasiKode: string | null;
		spdKlasifikasiKode: string | null;
		kode: string | null;
		kodeSkpd: string | null;
		spdKode: string | null;
		spdKodeSkpd: string | null;
		hasSt: boolean;
		hasSpd: boolean;
		tanggalSt: string | null;
		tanggalSpd: string | null;
		pelaksana: { nama: string; nip: string | null }[];
		tujuan: string;
		maksud: string;
		tanggalBerangkat: string;
		tanggalKembali: string;
		keterangan: string;
	}[] = [];

	for (const row of rows) {
		const hasSt =
			row.status === STATUS.REGISTERED && (nomorUrut === undefined || row.noUrut > nomorUrut);
		const hasSpd =
			row.withSpd === 1 &&
			row.spdStatus === STATUS.REGISTERED &&
			(nomorUrut === undefined || (row.spdNoUrut || 0) > nomorUrut);

		if (!hasSt && !hasSpd) continue;

		entries.push({
			id: row.id,
			noUrut: hasSt ? row.noUrut : 0,
			spdNoUrut: hasSpd ? row.spdNoUrut || 0 : 0,
			noTemplate: row.noTemplate || row.penomoran?.template || null,
			spdNoTemplate: row.spdNoTemplate || row.spdPenomoran?.template || null,
			klasifikasiKode: row.klasifikasi?.kode ?? null,
			spdKlasifikasiKode: row.spdKlasifikasi?.kode ?? row.klasifikasi?.kode ?? null,
			kode: row.penomoran?.kode ?? null,
			kodeSkpd: row.penomoran?.kodeSkpd ?? null,
			spdKode: row.spdPenomoran?.kode ?? row.penomoran?.kode ?? null,
			spdKodeSkpd: row.spdPenomoran?.kodeSkpd ?? row.penomoran?.kodeSkpd ?? null,
			hasSt,
			hasSpd,
			tanggalSt: hasSt ? row.tanggal : null,
			tanggalSpd: hasSpd ? row.spdTanggal : null,
			pelaksana: row.pelaksana.map((p) => ({ nama: p.nama, nip: p.nip })),
			tujuan: row.tempatTujuan,
			maksud: row.maksudPd,
			tanggalBerangkat: row.tanggalBerangkat,
			tanggalKembali: row.tanggalPulang,
			keterangan:
				row.pelaksana
					.map((p) => p.keterangan)
					.filter(Boolean)
					.join('; ') || ''
		});
	}

	entries.sort((a, b) => {
		const dateA = a.tanggalSt || a.tanggalSpd || '';
		const dateB = b.tanggalSt || b.tanggalSpd || '';
		if (dateA !== dateB) {
			return dateA.localeCompare(dateB);
		}
		const valA = a.noUrut || a.spdNoUrut;
		const valB = b.noUrut || b.spdNoUrut;
		return valA - valB;
	});

	const mappedEntries = entries.map((entry, idx) => ({
		nomorUrut: idx + 1,
		id: entry.id,
		nomorSt:
			entry.hasSt && entry.noTemplate
				? formatTemplatePenomoran({
						template: entry.noTemplate,
						context: {
							tanggal: entry.tanggalSt,
							klasifikasiKode: entry.klasifikasiKode,
							kode: entry.kode,
							kodeSkpd: entry.kodeSkpd,
							sifat: 'B',
							noUrut: entry.noUrut
						}
					})
				: null,
		tanggalSt: entry.tanggalSt,
		nomorSpd: entry.hasSpd
			? formatTemplatePenomoran({
					template: entry.spdNoTemplate,
					context: {
						tanggal: entry.tanggalSpd,
						klasifikasiKode: entry.spdKlasifikasiKode,
						kode: entry.spdKode,
						kodeSkpd: entry.spdKodeSkpd,
						sifat: 'B',
						noUrut: entry.spdNoUrut
					}
				})
			: null,
		tanggalSpd: entry.tanggalSpd,
		pelaksana: entry.pelaksana,
		tujuan: entry.tujuan,
		maksud: entry.maksud,
		tanggalBerangkat: entry.tanggalBerangkat,
		tanggalKembali: entry.tanggalKembali,
		keterangan: entry.keterangan
	}));

	return { items: mappedEntries };
};
