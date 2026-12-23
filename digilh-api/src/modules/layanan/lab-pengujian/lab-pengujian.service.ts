import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { resolveOrThrow, unprocessableEntity, validateOrThrow } from '@core/utils/error';
import {
	decrementPenomoranNomorUrut,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import {
	formatTemplatePenomoran,
	resolveTemplatePenomoran
} from '@modules/umum/penomoran/penomoran.service';

import type { NewLabTitikPantau } from '../lab-titik-pantau/lab-titik-pantau.model';
import { insertTitikPantau } from '../lab-titik-pantau/lab-titik-pantau.repository';
import { calculatePij } from './lab-pengujian.engine';
import type {
	LabPengujianDetailData,
	LabPengujianInput,
	LabPengujianQueryFilter,
	LabPengujianRow,
	LabPengujianUpdateInput,
	NewLabPengujianDetail
} from './lab-pengujian.model';
import {
	countPengujian,
	deletePengujian,
	deletePengujianDetails,
	findLatestPengujianByPenomoran,
	findManyPengujian,
	findPengujianById,
	findPengujianByIdForUpdate,
	insertPengujian,
	insertPengujianDetails,
	updatePengujian
} from './lab-pengujian.repository';

export const getPengujianList = async (filter?: LabPengujianQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyPengujian({ filter }),
		countPengujian({ filter })
	]);

	const totalPages = Math.ceil(total / limit) || 1;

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

export const getPengujianById = async (
	id: string,
	query?: { status?: { eq?: number } }
): Promise<LabPengujianDetailData> => {
	const data = await resolveOrThrow(() => findPengujianById({ id, query }), {
		id,
		dataName: 'Laporan Pengujian Laboratorium'
	});

	const template = data.nomorTemplate || data.penomoran?.template || data.penomoran?.kode;
	const nomor =
		template && data.nomorUrut !== null && data.nomorUrut !== undefined
			? formatTemplatePenomoran({
					template,
					context: {
						tanggal: data.tanggal,
						klasifikasiKode: data.klasifikasi?.kode,
						kode: data.penomoran?.kode,
						kodeSkpd: data.penomoran?.kodeSkpd,
						sifat: 'R',
						noUrut: data.nomorUrut
					}
				})
			: null;

	return { ...data, nomor, parameterPengujian: `${data.detail.length} Parameter` };
};

export const createPengujian = async (params: {
	data: LabPengujianInput;
	userId?: string;
}): Promise<LabPengujianRow> => {
	const { data, userId } = params;

	const tahun = new Date(data.tanggal).getFullYear();

	return await db.transaction(async (tx) => {
		let titikPantauId = data.titikPantauId;
		if (!titikPantauId) {
			// Buat Titik Pantau
			const newTitikPantau: NewLabTitikPantau = {
				alamat: data.alamatLokasi || data.namaLokasi,
				nama: data.namaLokasi,
				latitude: data.latitude,
				longitude: data.longitude,
				status: STATUS.ACTIVE,
				createdBy: userId,
				updatedBy: userId
			};
			const resTitikPantau = await insertTitikPantau({ client: tx, data: newTitikPantau });
			titikPantauId = resTitikPantau.id;
		}
		if (!titikPantauId) unprocessableEntity('Titik Pantau tidak ditemukan');
		const pijResult = calculatePij(data.detail);

		const { detail, ...pengujianData } = data;
		const pengujian = await insertPengujian({
			client: tx,
			data: {
				...pengujianData,
				titikPantauId,
				nomorUrut: null,
				tahun,
				skorPij: pijResult.skorPij.toString(),
				status: STATUS.DRAFT,
				createdBy: userId,
				updatedBy: userId
			}
		});

		const detailRows: NewLabPengujianDetail[] = data.detail.map((item, idx) => {
			const evaluated = pijResult.evaluatedDetails[idx];

			return {
				...item,
				bakuMutu: item.bakuMutu ?? null,
				hasil: item.hasil ?? null,

				pengujianId: pengujian.id,
				rasioCiLij:
					evaluated?.rasioCiLij !== null && evaluated?.rasioCiLij !== undefined
						? evaluated.rasioCiLij.toString()
						: null,
				rasioCiLijBaru:
					evaluated?.rasioCiLijBaru !== null && evaluated?.rasioCiLijBaru !== undefined
						? evaluated.rasioCiLijBaru.toString()
						: null,
				status: STATUS.ACTIVE,
				createdBy: userId,
				updatedBy: userId
			};
		});

		await insertPengujianDetails({ client: tx, details: detailRows });

		return pengujian;
	});
};

export const modifyPengujian = async (params: {
	id: string;
	data: LabPengujianUpdateInput;
	userId?: string;
}): Promise<LabPengujianRow> => {
	const { id, data, userId } = params;
	let skorPij: string | undefined;

	return await db.transaction(async (tx) => {
		if (data.detail) {
			const pijResult = calculatePij(data.detail);
			skorPij = pijResult.skorPij.toString();

			await deletePengujianDetails({ client: tx, pengujianId: id });

			const detailRows: NewLabPengujianDetail[] = data.detail.map((item, idx) => {
				const evaluated = pijResult.evaluatedDetails[idx];
				return {
					...item,
					bakuMutu: item.bakuMutu ?? null,
					hasil: item.hasil ?? null,
					pengujianId: id,
					rasioCiLij:
						evaluated?.rasioCiLij !== null && evaluated?.rasioCiLij !== undefined
							? evaluated.rasioCiLij.toString()
							: null,
					rasioCiLijBaru:
						evaluated?.rasioCiLijBaru !== null && evaluated?.rasioCiLijBaru !== undefined
							? evaluated.rasioCiLijBaru.toString()
							: null,
					status: STATUS.ACTIVE,
					createdBy: userId,
					updatedBy: userId
				};
			});

			await insertPengujianDetails({ client: tx, details: detailRows });
		}

		const isStatusUpdate = Object.keys(data).length === 1 && data.status !== undefined;

		const { detail: _, ...updateFields } = data;

		const updated = await updatePengujian({
			client: tx,
			id,
			data: {
				...updateFields,
				skorPij,
				tanggalSampling: data.tanggalSampling ? new Date(data.tanggalSampling) : undefined,
				tahun: data.tanggal ? new Date(data.tanggal).getFullYear() : undefined,
				updatedBy: userId
			},
			query: isStatusUpdate ? undefined : { lt: { status: STATUS.REGISTERED } }
		});

		if (updated) return updated;

		return validateOrThrow(() => findPengujianById({ id, client: tx }), {
			id,
			dataName: 'Laporan Pengujian Laboratorium',
			shouldLock: (check) => !!check && check.status >= STATUS.REGISTERED,
			lockedMessage: (check) =>
				`Laporan dengan status ${
					STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
				} tidak dapat diubah lagi.`
		});
	});
};

export const assignPengujianRegisterNumber = async (
	id: string,
	userId: string
): Promise<LabPengujianDetailData> => {
	await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findPengujianByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Laporan Pengujian Laboratorium',
			shouldError: (d) => d.nomorUrut !== null,
			errorCode: 'ALREADY_REGISTERED',
			errorMessage: 'Laporan pengujian sudah diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Laporan Pengujian' }
		);

		const registerDate = current.tanggal;

		if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
			unprocessableEntity(
				`Tanggal laporan (${registerDate}) tidak boleh lebih kecil dari tanggal register terakhir (${penomoran.tanggalTerakhir}).`
			);
		}

		const detail = await findPengujianById({ id, client: tx });
		const resolvedTemplate = resolveTemplatePenomoran({
			documentTemplate: current.nomorTemplate,
			penomoranTemplate: penomoran.template,
			fallbackTemplate: penomoran.kode,
			context: {
				tanggal: registerDate,
				klasifikasiKode: detail?.klasifikasi?.kode,
				kode: penomoran.kode,
				kodeSkpd: penomoran.kodeSkpd,
				sifat: 'R'
			}
		});

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: registerDate, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Laporan Pengujian' }
		);

		await updatePengujian({
			client: tx,
			id,
			data: {
				nomorTemplate: resolvedTemplate,
				nomorUrut: updatedPenomoran.nomorUrut,
				status: STATUS.REGISTERED,
				updatedBy: userId
			}
		});
	});

	return await getPengujianById(id);
};

export const revokePengujianRegisterNumber = async (
	id: string,
	userId: string
): Promise<LabPengujianDetailData> => {
	await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findPengujianByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Laporan Pengujian Laboratorium',
			shouldError: (d) => d.nomorUrut === null,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Laporan pengujian belum diregister.',
			errorStatusCode: 422
		});

		const penomoranId = current.penomoranId;
		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: penomoranId, client: tx }),
			{ id: penomoranId, dataName: 'Penomoran Laporan Pengujian' }
		);

		if (penomoran.nomorUrut !== current.nomorUrut) {
			unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap batalkan laporan dengan nomor urut terakhir terlebih dahulu.'
			);
		}

		await updatePengujian({
			client: tx,
			id,
			data: { nomorUrut: null, status: STATUS.DRAFT, updatedBy: userId }
		});

		const latest = await findLatestPengujianByPenomoran({ penomoranId, client: tx });

		const latestTanggal = latest ? latest.tanggal : null;

		await resolveOrThrow(
			() =>
				decrementPenomoranNomorUrut({ id: penomoranId, tanggalTerakhir: latestTanggal, client: tx }),
			{ id: penomoranId, dataName: 'Penomoran Laporan Pengujian' }
		);
	});

	return await getPengujianById(id);
};

export const removePengujian = async (id: string): Promise<{ deleted: true }> => {
	const result = await deletePengujian({ id, query: { lt: { status: STATUS.REGISTERED } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findPengujianById({ id }), {
		id,
		dataName: 'Laporan Pengujian Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.REGISTERED,
		lockedErrorCode: 'PENGUJIAN_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: () => 'Laporan yang telah diregister tidak dapat dihapus.'
	});
};
