import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import {
	decrementPenomoranNomorUrut,
	findPenomoranById,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import { resolveTemplatePenomoran } from '@modules/umum/penomoran/penomoran.service';
import { findManyPelaksana } from '@modules/umum/perjalanan-dinas/perjalanan-dinas-pelaksana.repository';
import { findSkpdById } from '@modules/umum/skpd/skpd.repository';
import type { SuratKeluarInsert } from '@modules/umum/surat-keluar/surat-keluar.model';
import {
	deleteSuratKeluar,
	findLatestSuratKeluarByPenomoran,
	findSuratKeluarByIdForUpdate,
	insertSuratKeluar
} from '@modules/umum/surat-keluar/surat-keluar.repository';

import {
	findChildSkpdIds,
	findNotaDinasPdById,
	findNotaDinasPdByIdForUpdate,
	findOverlappingNotaDinasPelaksana,
	findPelaksanaByNotaDinasPdId,
	updateNotaDinasPd
} from './nota-dinas-pd.repository';

export const checkNotaDinasOverlap = async (params: {
	pegawaiIds: string[];
	tanggalBerangkat: string;
	tanggalPulang: string;
	excludeNotaDinasId?: string;
	excludePerjalananDinasId?: string | null;
	client: DbTransaction;
}) => {
	const {
		pegawaiIds,
		tanggalBerangkat,
		tanggalPulang,
		excludeNotaDinasId,
		excludePerjalananDinasId,
		client
	} = params;
	if (pegawaiIds.length === 0) return;

	const ndOverlaps = await findOverlappingNotaDinasPelaksana({
		pegawaiIds,
		tanggalBerangkat,
		tanggalPulang,
		excludeId: excludeNotaDinasId,
		client
	});
	if (ndOverlaps.length > 0) {
		const first = ndOverlaps[0];
		return unprocessableEntity(
			`Pegawai ${first.nama} memiliki Nota Dinas PD lain yang bersinggungan (${first.maksudPd}: ${first.tanggalBerangkat} s/d ${first.tanggalPulang}).`,
			'OVERLAP_NOTA_DINAS'
		);
	}

	const pdOverlaps = await findManyPelaksana({
		pegawaiIds,
		tanggalBerangkat,
		tanggalPulang,
		excludeId: excludePerjalananDinasId ?? undefined,
		client,
		or: { status: STATUS.REGISTERED, spdStatus: STATUS.REGISTERED }
	});
	if (pdOverlaps.length > 0) {
		const first = pdOverlaps[0];
		return unprocessableEntity(
			`Pegawai ${first.nama} memiliki perjalanan dinas lain yang bersinggungan (${first.maksudPd}: ${first.tanggalBerangkat} s/d ${first.tanggalPulang}).`,
			'OVERLAP_PERJALANAN_DINAS'
		);
	}
};

export const isSubOpdRecord = (unit: { skpdId: string | null; isSubUnit: number }): boolean =>
	unit.skpdId !== null || unit.isSubUnit === 1;

export const resolveAllowedPenomoranSkpdIds = async (params: {
	targetSkpdId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { targetSkpdId, client = db } = params;
	const targetSkpd = await resolveOrThrow(() => findSkpdById({ id: targetSkpdId, client }), {
		id: targetSkpdId,
		dataName: 'SKPD'
	});

	const subOpd = isSubOpdRecord(targetSkpd);
	if (subOpd) {
		const allowedIds = [targetSkpd.id];
		if (targetSkpd.skpdId) {
			allowedIds.push(targetSkpd.skpdId);
		}
		return {
			targetSkpd,
			isSubOpd: true,
			parentSkpdId: targetSkpd.skpdId,
			allowedSkpdIds: [...new Set(allowedIds)]
		};
	}

	const childIds = await findChildSkpdIds({ parentSkpdId: targetSkpd.id, client });
	return {
		targetSkpd,
		isSubOpd: false,
		parentSkpdId: null,
		allowedSkpdIds: [targetSkpd.id, ...childIds]
	};
};

export const validatePenomoranNotaDinas = async (params: {
	penomoranId: string;
	skpdId: string;
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, skpdId, tahun, client = db } = params;
	const penomoranRow = await resolveOrThrow(() => findPenomoranById({ id: penomoranId, client }), {
		id: penomoranId,
		dataName: 'Penomoran Surat Keluar'
	});

	if (penomoranRow.kategori !== 'SURAT-KELUAR') {
		throw new AppError({
			errorCode: 'INVALID_PENOMORAN_KATEGORI',
			message:
				'Penomoran Nota Dinas Perjalanan Dinas wajib menggunakan penomoran berkategori Surat Keluar, bukan buku register perjalanan dinas (SPD/SPT).',
			statusCode: 422
		});
	}

	const hierarchy = await resolveAllowedPenomoranSkpdIds({ targetSkpdId: skpdId, client });
	if (!hierarchy.allowedSkpdIds.includes(penomoranRow.skpdId)) {
		throw new AppError({
			errorCode: 'PENOMORAN_SKPD_MISMATCH',
			message:
				'Penomoran harus berasal dari OPD atau sub-OPD yang sesuai dengan Nota Dinas Perjalanan Dinas.',
			statusCode: 422
		});
	}

	if (penomoranRow.tahun !== tahun) {
		throw new AppError({
			errorCode: 'PENOMORAN_TAHUN_MISMATCH',
			message: 'Tahun penomoran tidak sesuai dengan tahun tanggal Nota Dinas.',
			statusCode: 422
		});
	}

	return { penomoran: penomoranRow, hierarchy };
};

export const assignNotaDinasPdRegisterNumber = async (
	id: string,
	userId: string,
	tanggalInput?: string
) => {
	return db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findNotaDinasPdByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas',
			shouldError: (d) => d.status === STATUS.REGISTERED || d.suratKeluarId !== null,
			errorCode: 'ALREADY_REGISTERED',
			errorMessage: 'Nota Dinas Perjalanan Dinas sudah diregister.',
			errorStatusCode: 422
		});

		const effectiveTanggal = tanggalInput ?? current.tanggal;
		if (!effectiveTanggal) {
			return unprocessableEntity(
				'Tanggal Nota Dinas wajib diisi terlebih dahulu sebelum melakukan registrasi nomor.'
			);
		}
		const effectiveTahun = parseInt(effectiveTanggal.split('-')[0], 10);

		const currentPelaksana = await findPelaksanaByNotaDinasPdId({ notaDinasPdId: id, client: tx });
		const pegawaiIds = currentPelaksana.map((p) => p.pegawaiId).filter((pid): pid is string => !!pid);
		await checkNotaDinasOverlap({
			pegawaiIds,
			tanggalBerangkat: current.tanggalBerangkat,
			tanggalPulang: current.tanggalPulang,
			excludeNotaDinasId: id,
			excludePerjalananDinasId: current.perjalananDinasId,
			client: tx
		});

		await validatePenomoranNotaDinas({
			penomoranId: current.penomoranId,
			skpdId: current.skpdId,
			tahun: effectiveTahun,
			client: tx
		});

		const penomoranRow = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoranRow.tanggalTerakhir && effectiveTanggal < penomoranRow.tanggalTerakhir) {
			return unprocessableEntity(
				`Tanggal Nota Dinas (${effectiveTanggal}) tidak boleh lebih kecil dari tanggal surat terakhir yang diregister (${penomoranRow.tanggalTerakhir}).`
			);
		}

		const detail = await findNotaDinasPdById({ id, client: tx });
		const resolvedTemplate = resolveTemplatePenomoran({
			documentTemplate: current.noTemplate,
			penomoranTemplate: penomoranRow.template,
			context: {
				tanggal: effectiveTanggal,
				klasifikasiKode: detail?.klasifikasi?.kode,
				kode: penomoranRow.kode,
				kodeSkpd: penomoranRow.kodeSkpd,
				sifat: 'B'
			}
		});

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: effectiveTanggal, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		const suratKeluarData: SuratKeluarInsert = {
			skpdId: penomoranRow.skpdId,
			penomoranId: current.penomoranId,
			kategori: 'SURAT-KELUAR',
			klasifikasiId: current.klasifikasiId,
			namaSkpd: current.namaSkpd,
			tanggal: effectiveTanggal,
			noTemplate: resolvedTemplate,
			noUrut: updatedPenomoran.nomorUrut,
			tujuan: current.tujuanSurat,
			tembusan: current.tembusan,
			perihal: current.perihal,
			isiRingkas: current.isiRingkas,
			sifat: 'B',
			tahun: effectiveTahun,
			keterangan: current.keterangan,
			status: STATUS.REGISTERED,
			createdBy: current.createdBy,
			updatedBy: userId
		};

		const createdSuratKeluar = await insertSuratKeluar({ data: suratKeluarData, client: tx });

		await resolveOrThrow(
			() =>
				updateNotaDinasPd({
					id,
					data: {
						tanggal: effectiveTanggal,
						tahun: effectiveTahun,
						suratKeluarId: createdSuratKeluar.id,
						noTemplate: resolvedTemplate,
						noUrut: updatedPenomoran.nomorUrut,
						status: STATUS.REGISTERED,
						updatedBy: userId
					},
					client: tx
				}),
			{ id, dataName: 'Nota Dinas Perjalanan Dinas' }
		);

		return resolveOrThrow(() => findNotaDinasPdById({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas'
		});
	});
};

export const revokeNotaDinasPdRegisterNumber = async (id: string, userId: string) => {
	return db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findNotaDinasPdByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas',
			shouldError: (d) => d.status !== STATUS.REGISTERED || !d.suratKeluarId,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Nota Dinas Perjalanan Dinas belum diregister.',
			errorStatusCode: 422
		});

		const suratKeluarId = current.suratKeluarId as string;
		const skRow = await resolveOrThrow(
			() => findSuratKeluarByIdForUpdate({ id: suratKeluarId, client: tx }),
			{ id: suratKeluarId, dataName: 'Surat Keluar' }
		);

		const penomoranRow = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: skRow.penomoranId, client: tx }),
			{ id: skRow.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoranRow.nomorUrut !== skRow.noUrut) {
			return unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap batalkan nomor surat keluar terakhir terlebih dahulu.'
			);
		}

		// Clear FK surat_keluar_id first (ON DELETE RESTRICT) before deleting the register row
		await resolveOrThrow(
			() =>
				updateNotaDinasPd({
					id,
					data: { suratKeluarId: null, noUrut: 0, status: STATUS.DRAFT, updatedBy: userId },
					client: tx
				}),
			{ id, dataName: 'Nota Dinas Perjalanan Dinas' }
		);

		await resolveOrThrow(() => deleteSuratKeluar({ id: skRow.id, client: tx }), {
			id: skRow.id,
			dataName: 'Surat Keluar'
		});

		const latestSurat = await findLatestSuratKeluarByPenomoran({
			penomoranId: skRow.penomoranId,
			client: tx
		});

		await resolveOrThrow(
			() =>
				decrementPenomoranNomorUrut({
					id: skRow.penomoranId,
					tanggalTerakhir: latestSurat?.tanggal ?? null,
					client: tx
				}),
			{ id: skRow.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		return resolveOrThrow(() => findNotaDinasPdById({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas'
		});
	});
};
