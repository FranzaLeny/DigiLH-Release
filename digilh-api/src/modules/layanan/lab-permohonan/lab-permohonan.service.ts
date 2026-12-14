import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { AppError, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { findMetodeById } from '@modules/layanan/lab-parameter/lab-parameter.repository';
import { insertTitikPantau } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.repository';

import type {
	LabPermohonanDetail,
	LabPermohonanInput,
	LabPermohonanParameterInput,
	LabPermohonanQueryFilter,
	LabPermohonanRow,
	LabPermohonanUpdateInput
} from './lab-permohonan.model';
import {
	countPermohonan,
	deletePermohonan,
	deletePermohonanParameters,
	findManyPermohonan,
	findMaxNomorUrutPermohonanByTahun,
	findPermohonanById,
	insertPermohonan,
	insertPermohonanParameters,
	updatePermohonan
} from './lab-permohonan.repository';

const resolveVerifiedParameters = async (
	tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
	parameters: LabPermohonanParameterInput[]
): Promise<{ verifiedParams: LabPermohonanParameterInput[]; totalBiaya: string }> => {
	const verifiedParams = await Promise.all(
		parameters.map(async (item) => {
			const metode = await findMetodeById({
				client: tx,
				id: item.metodeId,
				query: { parameterId: item.parameterId }
			});
			if (!metode) {
				throw new AppError({
					statusCode: 400,
					errorCode: 'METODE_PARAMETER_NOT_FOUND',
					message: 'Metode pengujian untuk parameter yang dipilih tidak ditemukan.'
				});
			}
			return {
				...item,
				biaya: metode.biaya,
				dasarHukumBiaya: metode.dasarHukumBiaya ?? item.dasarHukumBiaya ?? null
			};
		})
	);

	const totalBiaya = verifiedParams.reduce((acc, curr) => acc + Number(curr.biaya), 0).toFixed(2);

	return { verifiedParams, totalBiaya };
};

const generateNomorPermohonan = ({
	nomorUrut,
	tanggal
}: Pick<LabPermohonanRow, 'nomorUrut' | 'tanggal'>): string => {
	const d = new Date(tanggal);
	if (Number.isNaN(d.getTime())) return '';

	const cleanStr = new Intl.DateTimeFormat('id-ID', {
		day: '2-digit',
		month: '2-digit',
		year: '2-digit'
	})
		.format(d)
		.replace(/\D/g, '');
	const formattedUrut = String(nomorUrut).padStart(3, '0');
	return [cleanStr.slice(0, 2), cleanStr.slice(2, 4), formattedUrut, cleanStr.slice(4, 6)].join(' ');
};

export const getPermohonanList = async (filter?: LabPermohonanQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyPermohonan({ filter }),
		countPermohonan({ filter })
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

export const getPermohonanById = async (id: string): Promise<LabPermohonanDetail> => {
	return resolveOrThrow(() => findPermohonanById({ id }), {
		id,
		dataName: 'Permohonan Pengujian Laboratorium'
	});
};

export const createPermohonan = async (params: {
	data: LabPermohonanInput;
	userId?: string;
}): Promise<LabPermohonanRow & { nomor: string }> => {
	let {
		data: { titikPantauId, parameter, ...data },
		userId
	} = params;
	const tahun = new Date(data.tanggal).getFullYear();
	return await db.transaction(async (tx) => {
		const maxNomorUrut = await findMaxNomorUrutPermohonanByTahun({ client: tx, tahun });
		const nomorUrut = maxNomorUrut + 1;
		if (!titikPantauId) {
			const newTitik = await insertTitikPantau({
				client: tx,
				data: {
					nama: data.namaLokasi,
					alamat: data.alamatLokasi,
					latitude: data.latitude,
					longitude: data.longitude,
					status: STATUS.ACTIVE,
					createdBy: userId,
					updatedBy: userId
				}
			});
			titikPantauId = newTitik.id;
		}

		const { verifiedParams, totalBiaya } = await resolveVerifiedParameters(tx, parameter);

		const permohonan = await insertPermohonan({
			client: tx,
			data: {
				...data,
				tahun,
				nomorUrut: nomorUrut,
				titikPantauId,
				totalBiaya,
				status: userId ? STATUS.ACCEPTED : STATUS.DRAFT,
				createdBy: params.userId,
				updatedBy: params.userId
			}
		});

		const paramRows = verifiedParams.map((item) => ({
			...item,
			permohonanId: permohonan.id,
			createdBy: params.userId,
			updatedBy: params.userId
		}));

		await insertPermohonanParameters({ client: tx, dataList: paramRows });

		return {
			...permohonan,
			nomor: generateNomorPermohonan({ nomorUrut: permohonan.nomorUrut, tanggal: permohonan.tanggal })
		};
	});
};

export const modifyPermohonan = async (params: {
	id: string;
	data: LabPermohonanUpdateInput;
	userId?: string;
}): Promise<LabPermohonanRow & { nomor: string }> => {
	const {
		id,
		data: { parameter, ...data },
		userId
	} = params;

	return await db.transaction(async (tx) => {
		let totalBiaya: string | undefined;

		if (parameter?.length) {
			const verified = await resolveVerifiedParameters(tx, parameter);
			totalBiaya = verified.totalBiaya;

			await deletePermohonanParameters({ client: tx, permohonanId: id });
			const paramRows = verified.verifiedParams.map((item) => ({
				permohonanId: id,
				...item,
				createdBy: userId,
				updatedBy: userId
			}));
			await insertPermohonanParameters({ client: tx, dataList: paramRows });
		}

		const isStatusUpdate = Object.keys(data).length === 1 && data.status !== undefined;

		const updated = await updatePermohonan({
			client: tx,
			id,
			data: {
				...data,
				...(totalBiaya !== undefined ? { totalBiaya } : {}),
				catatan: data.catatan,
				status: data.status,
				updatedBy: userId
			},
			query: isStatusUpdate ? undefined : { lt: { status: STATUS.FINALIZED } }
		});

		if (updated)
			return {
				...updated,
				nomor: generateNomorPermohonan({ nomorUrut: updated.nomorUrut, tanggal: updated.tanggal })
			};

		return validateOrThrow(() => findPermohonanById({ id, client: tx }), {
			id,
			dataName: 'Permohonan Pengujian Laboratorium',
			shouldLock: (check) => !!check && check.status >= STATUS.FINALIZED,
			lockedMessage: (check) =>
				`Permohonan dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat diubah lagi.`
		});
	});
};

export const removePermohonan = async (id: string): Promise<{ deleted: true }> => {
	const result = await deletePermohonan({ id, query: { lt: { status: STATUS.FINALIZED } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findPermohonanById({ id }), {
		id,
		dataName: 'Permohonan Pengujian Laboratorium',
		shouldLock: (check) => !!check && check.status >= STATUS.FINALIZED,
		lockedErrorCode: 'PERMOHONAN_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Permohonan dengan status ${STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status} tidak dapat dihapus lagi.`
	});
};
