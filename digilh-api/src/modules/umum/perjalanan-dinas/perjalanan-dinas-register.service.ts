import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import type { PerjalananDinasInsert } from '@modules/schema';
import {
	decrementPenomoranNomorUrut,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import { resolveTemplatePenomoran } from '@modules/umum/penomoran/penomoran.service';
import { deleteAbsen, insertManyAbsen } from '@modules/umum/presensi/presensi-absen.repository';
import { WC_NO_SPD, WC_NO_ST } from '@/core/constants/surat';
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
	const id = crypto.randomUUID();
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
			kodeSkpd: penomoran.kodeSkpd || detail?.skpd?.kode,
			kodeJenisNaskah: detail?.penomoran?.jenisNaskah?.kode,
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
		status: STATUS.DRAFT,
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
			kodeSkpd: penomoran.kodeSkpd || detail?.skpd?.kode,
			kodeJenisNaskah: detail?.spdPenomoran?.jenisNaskah?.kode,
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
		spdStatus: STATUS.DRAFT,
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
			noTemplate: row.noTemplate,
			spdNoTemplate: row.spdNoTemplate,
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
				? entry.noTemplate.replace(WC_NO_ST, String(entry.noUrut))
				: null,
		tanggalSt: entry.tanggalSt,
		nomorSpd: entry.hasSpd
			? (entry.spdNoTemplate || '').replace(WC_NO_SPD, String(entry.spdNoUrut))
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
