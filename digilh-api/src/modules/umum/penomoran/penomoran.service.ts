import { DrizzleQueryError } from 'drizzle-orm';

import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { AppError, resolveOrThrow, unprocessableEntity, validateOrThrow } from '@core/utils/error';
import {
	WC_BULAN,
	WC_KLASIFIKASI,
	WC_KODE,
	WC_NO,
	WC_SIFAT,
	WC_SKPD,
	WC_TAHUN
} from '@/core/constants/surat';

import { ensureJenisNaskahActive } from './jenis-naskah.service';
import type {
	PenomoranCopyInput,
	PenomoranInput,
	PenomoranInsert,
	PenomoranUpdateInput
} from './penomoran.model';
import {
	type CountPenomoranOptions,
	countPenomoran,
	deletePenomoran,
	type FindManyPenomoranOptions,
	findActivePenomoranByTahun,
	findManyPenomoran,
	findPenomoranById,
	insertManyPenomoran,
	insertPenomoran,
	updatePenomoran
} from './penomoran.repository';

export type GetPenomoranListOptions = FindManyPenomoranOptions & { page?: number };

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const throwDuplicatePenomoran = (err: unknown): never => {
	if (
		err instanceof DrizzleQueryError &&
		err.cause &&
		'code' in err.cause &&
		err.cause.code === '23505'
	) {
		throw new AppError({
			message: 'Penomoran untuk Jenis Naskah, SKPD, dan tahun tersebut sudah ada.',
			errorCode: 'DUPLICATE_DATA',
			statusCode: 409
		});
	}
	throw err;
};

export interface TemplateContext {
	tanggal?: string | null;
	klasifikasiKode?: string | null;
	kode?: string | null;
	kodeSkpd?: string | null;
	sifat?: string | null;
}

export interface FormatTemplateContext extends TemplateContext {
	noUrut?: number | string | null;
	noPlaceholder?: string | null;
}

const validateTemplateFields = (params: {
	template?: string | null;
	kode?: string | null;
	kodeSkpd?: string | null;
}) => {
	const { template, kode, kodeSkpd } = params;
	if (template?.includes(WC_KODE) && !kode?.trim()) {
		unprocessableEntity(
			'Kode pada penomoran wajib diisi apabila template menggunakan placeholder {kode}.',
			'KODE_REQUIRED_FOR_TEMPLATE'
		);
	}
	if (template?.includes(WC_SKPD) && !kodeSkpd?.trim()) {
		unprocessableEntity(
			'Kode SKPD pada penomoran wajib diisi apabila template menggunakan placeholder {kode_skpd}.',
			'KODE_SKPD_REQUIRED_FOR_TEMPLATE'
		);
	}
};

export const formatTemplatePenomoran = (params: {
	template?: string | null;
	context: FormatTemplateContext;
}): string => {
	const { template, context } = params;
	if (!template || template.trim().length === 0) return '';

	const [tahunStr, bulanStr] = (context.tanggal ?? '').split('-');
	const bulanNum = bulanStr ? parseInt(bulanStr, 10) : Number.NaN;
	const bulanRomawi = ROMAN_MONTHS[bulanNum - 1] || WC_BULAN;

	const resolved = template
		.replaceAll(WC_KLASIFIKASI, context.klasifikasiKode || WC_KLASIFIKASI)
		.replaceAll(WC_SIFAT, context.sifat || WC_SIFAT)
		.replaceAll(WC_KODE, context.kode || WC_KODE)
		.replaceAll(WC_SKPD, context.kodeSkpd || WC_SKPD)
		.replaceAll(WC_BULAN, bulanRomawi)
		.replaceAll(WC_TAHUN, tahunStr || WC_TAHUN);

	const hasNoUrut =
		context.noUrut !== null &&
		context.noUrut !== undefined &&
		String(context.noUrut).trim() !== '' &&
		Number(context.noUrut) !== 0;

	const replacement = hasNoUrut ? String(context.noUrut) : context.noPlaceholder;
	if (!replacement) return resolved;

	return resolved.includes(WC_NO) ? resolved.replaceAll(WC_NO, replacement) : resolved;
};

export interface FormatNomorSuratAgendaParams {
	noTemplate: string | null;
	penomoranTemplate: string | null;
	noUrut: number;
	tanggal: string;
	klasifikasiKode: string | null;
	penomoranKode: string | null;
	kodeSkpd: string | null;
	sifat: string | null;
}

export const formatNomorSuratAgenda = (params: FormatNomorSuratAgendaParams): string => {
	const template = params.noTemplate || params.penomoranTemplate;
	if (!template || template.trim().length === 0) {
		return String(params.noUrut);
	}
	return formatTemplatePenomoran({
		template,
		context: {
			tanggal: params.tanggal,
			klasifikasiKode: params.klasifikasiKode,
			kode: params.penomoranKode,
			kodeSkpd: params.kodeSkpd,
			sifat: params.sifat,
			noUrut: params.noUrut
		}
	});
};

export const resolveTemplatePenomoran = (params: {
	documentTemplate?: string | null;
	penomoranTemplate?: string | null;
	fallbackTemplate?: string | null;
	context: TemplateContext;
}): string => {
	const { documentTemplate, penomoranTemplate, fallbackTemplate, context } = params;
	const rawTemplate =
		(documentTemplate && documentTemplate.trim().length > 0 ? documentTemplate : null) ||
		(penomoranTemplate && penomoranTemplate.trim().length > 0 ? penomoranTemplate : null) ||
		(fallbackTemplate && fallbackTemplate.trim().length > 0 ? fallbackTemplate : null);

	if (!rawTemplate) {
		return unprocessableEntity('Template penomoran belum diatur pada dokumen.', 'TEMPLATE_NOT_FOUND');
	}

	if (rawTemplate.includes(WC_KLASIFIKASI) && !context.klasifikasiKode) {
		return unprocessableEntity(
			'Klasifikasi surat wajib diisi untuk template penomoran ini.',
			'KLASIFIKASI_REQUIRED_FOR_TEMPLATE'
		);
	}

	validateTemplateFields({ template: rawTemplate, kode: context.kode, kodeSkpd: context.kodeSkpd });

	return formatTemplatePenomoran({ template: rawTemplate, context });
};

export const getPenomoranList = async (options: GetPenomoranListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [penomorans, total] = await Promise.all([
		findManyPenomoran({ options: { ...findOptions, limit, offset } }),
		countPenomoran({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: penomorans,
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

export const getPenomoranCount = async (options?: CountPenomoranOptions) => {
	const result = await countPenomoran({ options });
	return { count: result };
};

export const getPenomoranById = async (id: string) => {
	return resolveOrThrow(() => findPenomoranById({ id }), { id, dataName: 'Penomoran' });
};

export const createPenomoran = async (data: PenomoranInput, userId: string) => {
	validateTemplateFields({ template: data.template, kode: data.kode, kodeSkpd: data.kodeSkpd });

	try {
		return await db.transaction(async (tx) => {
			await ensureJenisNaskahActive(data.jenisNaskahId, tx);

			const insertData: PenomoranInsert = {
				...data,
				status: STATUS.DRAFT,
				tanggalTerakhir: null,
				createdBy: userId,
				updatedBy: userId
			};
			return insertPenomoran({ data: insertData, client: tx });
		});
	} catch (err) {
		return throwDuplicatePenomoran(err);
	}
};

export const modifyPenomoran = async (id: string, data: PenomoranUpdateInput, userId: string) => {
	try {
		return await db.transaction(async (tx) => {
			if (data.jenisNaskahId !== undefined) {
				await ensureJenisNaskahActive(data.jenisNaskahId, tx);
			}
			if (data.template !== undefined || data.kode !== undefined || data.kodeSkpd !== undefined) {
				const existing = await resolveOrThrow(() => findPenomoranById({ id, client: tx }), {
					id,
					dataName: 'Penomoran'
				});
				const nextTemplate = data.template !== undefined ? data.template : existing.template;
				const nextKode = data.kode !== undefined ? data.kode : existing.kode;
				const nextKodeSkpd = data.kodeSkpd !== undefined ? data.kodeSkpd : existing.kodeSkpd;
				validateTemplateFields({ template: nextTemplate, kode: nextKode, kodeSkpd: nextKodeSkpd });
			}

			const updateData: Partial<PenomoranInsert> = { ...data, updatedBy: userId };
			const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;
			const isCounterUpdate = Object.keys(data).length === 1 && 'nomorUrut' in data;

			let query: { lt?: { status?: number }; eq?: { status?: number } } | undefined;
			if (isStatusUpdate) {
				query = undefined;
			} else if (isCounterUpdate) {
				query = { eq: { status: STATUS.ACTIVE } };
			} else {
				query = { lt: { status: STATUS.ACTIVE } };
			}

			const result = await updatePenomoran({ id, data: updateData, query, client: tx });
			if (result) return result;

			return validateOrThrow(() => findPenomoranById({ id, client: tx }), {
				id,
				dataName: 'Penomoran',
				shouldLock: (check) => {
					if (!check) return false;
					if (isCounterUpdate) return check.status !== STATUS.ACTIVE;
					return check.status >= STATUS.ACTIVE;
				},
				lockedMessage: (check) => {
					if (!check) return '';
					if (isCounterUpdate) {
						return 'Data counter hanya dapat diubah saat status aktif.';
					}
					return `Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat diubah lagi`;
				}
			});
		});
	} catch (err) {
		return throwDuplicatePenomoran(err);
	}
};

export const removePenomoran = async (id: string) => {
	const result = await deletePenomoran({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findPenomoranById({ id }), {
		id,
		dataName: 'Penomoran',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};

export const copyPenomoranToNextYear = async (input: PenomoranCopyInput, userId: string) => {
	return db.transaction(async (tx) => {
		const [sources, existingTargets] = await Promise.all([
			findActivePenomoranByTahun({ tahun: input.tahunSumber, skpdId: input.skpdId, client: tx }),
			findManyPenomoran({
				options: { tahun: input.tahunTujuan, skpdId: input.skpdId, limit: 10000 },
				client: tx
			})
		]);

		const existingKeys = new Set(
			existingTargets.map((item) => `${item.jenisNaskahId}:${item.skpdId}`)
		);

		const rowsToInsert: PenomoranInsert[] = sources
			.filter((src) => !existingKeys.has(`${src.jenisNaskahId}:${src.skpdId}`))
			.map((src) => {
				const newName = src.nama.replaceAll(`${input.tahunSumber}`, input.tahunTujuan.toString());
				const newTemplate = src.template?.replaceAll(
					`${input.tahunSumber}`,
					input.tahunTujuan.toString()
				);
				return {
					jenisNaskahId: src.jenisNaskahId,
					kategori: src.kategori,
					skpdId: src.skpdId,
					tahun: input.tahunTujuan,
					nama: newName,
					kode: src.kode,
					template: newTemplate,
					kodeSkpd: src.kodeSkpd,
					nomorUrut: 0,
					tanggalTerakhir: null,
					deskripsi: src.deskripsi,
					keterangan: src.keterangan,
					status: STATUS.DRAFT,
					createdBy: userId,
					updatedBy: userId
				};
			});

		const items = await insertManyPenomoran({ data: rowsToInsert, client: tx });

		return { items };
	});
};
