import { STATUS } from '@core/constants/status';
import { getRoleAccess } from '@core/lib/auth-access';
import db, { type DbTransaction } from '@core/lib/db';
import type { SessionUser } from '@core/lib/hono/types';
import { forbidden, resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import { findPenomoranByIdForUpdate } from '@modules/umum/penomoran/penomoran.repository';
import { formatDate } from '@/core/utils/date';

import {
	findPerjalananDinasById,
	findPerjalananDinasByIdForUpdate,
	updatePerjalananDinas
} from './perjalanan-dinas.repository';
import { checkOverlap, type PerjalananDinasForUpdate } from './perjalanan-dinas-register.service';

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
