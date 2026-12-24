import { STATUS } from '@core/constants/status';
import { KATEGORI_SURAT_KELUAR } from '@core/constants/surat';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import {
	decrementPenomoranNomorUrut,
	findPenomoranById,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import {
	formatTemplatePenomoran,
	resolveTemplatePenomoran
} from '@modules/umum/penomoran/penomoran.service';

import type {
	SuratKeluarAgendaItem,
	SuratKeluarAgendaQuery,
	SuratKeluarInput,
	SuratKeluarInsert,
	SuratKeluarUpdateInput
} from './surat-keluar.model';
import {
	type CountSuratKeluarOptions,
	countSuratKeluar,
	deleteSuratKeluar,
	type FindManySuratKeluarOptions,
	findLatestSuratKeluarByPenomoran,
	findManySuratKeluar,
	findManySuratKeluarAgenda,
	findSuratKeluarById,
	findSuratKeluarByIdForUpdate,
	insertSuratKeluar,
	updateSuratKeluar
} from './surat-keluar.repository';

export type GetSuratKeluarListOptions = FindManySuratKeluarOptions & { page?: number };

const throwSuratKeluarGuardError = async (params: {
	id: string;
	verb: 'ubah' | 'hapus' | 'register' | 'batalkan nomor';
	pastVerb?: 'diubah' | 'dihapus';
	client?: typeof db | DbTransaction;
}) => {
	const { id, verb, pastVerb, client = db } = params;
	return resolveOrThrow(() => findSuratKeluarById({ id, client }), {
		id,
		dataName: 'Surat Keluar',
		shouldError: (d) =>
			Boolean(d.suratPengantar) ||
			Boolean(d.notaDinasPd) ||
			(pastVerb !== undefined && d.status >= STATUS.REGISTERED),
		errorCode: (d) =>
			d.suratPengantar
				? 'MANAGED_BY_SURAT_PENGANTAR'
				: d.notaDinasPd
					? 'MANAGED_BY_NOTA_DINAS_PD'
					: 'DATA_LOCKED',
		errorMessage: (d) =>
			d.suratPengantar
				? `Data ini merupakan Surat Pengantar. Silakan ${verb} melalui modul Surat Pengantar.`
				: d.notaDinasPd
					? `Data ini merupakan Nota Dinas Perjalanan Dinas. Silakan ${verb} melalui modul Nota Dinas Perjalanan Dinas.`
					: `Data tidak dapat ${pastVerb} karena sudah diregister.`,
		errorStatusCode: 422
	});
};

export const getSuratKeluarList = async (options: GetSuratKeluarListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySuratKeluar({ options: { ...findOptions, limit, offset } }),
		countSuratKeluar({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: data,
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

export const getSuratKeluarCount = async (options: CountSuratKeluarOptions) => {
	const result = await countSuratKeluar({ options });
	return { count: result };
};

export const getSuratKeluarById = async (id: string) => {
	return resolveOrThrow(() => findSuratKeluarById({ id }), { id, dataName: 'Surat Keluar' });
};

const validatePenomoranSuratKeluar = (params: {
	penomoranKategori: string;
	suratKeluarKategori: string;
}) => {
	const { penomoranKategori, suratKeluarKategori } = params;
	if (!(KATEGORI_SURAT_KELUAR as readonly string[]).includes(penomoranKategori)) {
		throw new AppError({
			errorCode: 'INVALID_PENOMORAN_KATEGORI',
			message:
				'Penomoran Surat Keluar hanya dapat menggunakan penomoran berkategori Surat Keluar, Surat Keputusan, atau LHU.',
			statusCode: 422
		});
	}
	if (penomoranKategori !== suratKeluarKategori) {
		throw new AppError({
			errorCode: 'INVALID_PENOMORAN_KATEGORI',
			message: 'Kategori penomoran tidak sesuai dengan kategori Surat Keluar yang dipilih.',
			statusCode: 422
		});
	}
};

export const createSuratKeluar = async (data: SuratKeluarInput, userId: string) => {
	const penomoranRow = await resolveOrThrow(() => findPenomoranById({ id: data.penomoranId }), {
		id: data.penomoranId,
		dataName: 'Penomoran Surat Keluar'
	});
	validatePenomoranSuratKeluar({
		penomoranKategori: penomoranRow.kategori,
		suratKeluarKategori: data.kategori ?? 'SURAT-KELUAR'
	});

	const tahun = parseInt(data.tanggal.split('-')[0], 10);
	const insertData: SuratKeluarInsert = {
		...data,
		kategori: data.kategori ?? 'SURAT-KELUAR',
		tahun,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};
	return insertSuratKeluar({ data: insertData });
};

export const modifySuratKeluar = async (
	id: string,
	data: SuratKeluarUpdateInput,
	userId: string
) => {
	const isStatusUpdate =
		Object.keys(data).length > 0 && Object.keys(data).every((key) => key === 'status');

	if (!isStatusUpdate && (data.penomoranId !== undefined || data.kategori !== undefined)) {
		const existing = await throwSuratKeluarGuardError({ id, verb: 'ubah', pastVerb: 'diubah' });
		const targetPenomoranId = data.penomoranId ?? existing.penomoranId;
		const targetKategori = data.kategori ?? existing.kategori;
		const penomoranRow = await resolveOrThrow(() => findPenomoranById({ id: targetPenomoranId }), {
			id: targetPenomoranId,
			dataName: 'Penomoran Surat Keluar'
		});
		validatePenomoranSuratKeluar({
			penomoranKategori: penomoranRow.kategori,
			suratKeluarKategori: targetKategori
		});
	}

	const updateData: Partial<SuratKeluarInsert> = { ...data, updatedBy: userId };
	if (data.tanggal) {
		updateData.tahun = parseInt(data.tanggal.split('-')[0], 10);
	}

	const result = await updateSuratKeluar({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.REGISTERED } }
	});

	if (result) return result;

	return throwSuratKeluarGuardError({ id, verb: 'ubah', pastVerb: 'diubah' });
};

export const removeSuratKeluar = async (id: string) => {
	const result = await deleteSuratKeluar({ id, query: { lt: { status: STATUS.REGISTERED } } });
	if (result) return { deleted: true };

	return throwSuratKeluarGuardError({ id, verb: 'hapus', pastVerb: 'dihapus' });
};

export const assignSuratKeluarRegisterNumber = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratKeluarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar',
			shouldError: (d) => d.status === STATUS.REGISTERED,
			errorCode: 'ALREADY_REGISTERED',
			errorMessage: 'Surat Keluar sudah diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		validatePenomoranSuratKeluar({
			penomoranKategori: penomoran.kategori,
			suratKeluarKategori: current.kategori
		});

		const registerDate = current.tanggal;

		if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
			unprocessableEntity(
				`Tanggal surat (${registerDate}) tidak boleh lebih kecil dari tanggal surat terakhir yang diregister (${penomoran.tanggalTerakhir}).`
			);
		}

		const detail = await findSuratKeluarById({ id, client: tx });
		const resolvedTemplate = resolveTemplatePenomoran({
			documentTemplate: current.noTemplate,
			penomoranTemplate: penomoran.template,
			context: {
				tanggal: registerDate,
				klasifikasiKode: detail?.klasifikasi?.kode,
				kode: penomoran.kode,
				kodeSkpd: penomoran.kodeSkpd,
				sifat: detail?.sifat
			}
		});

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: registerDate, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		const updateData: Partial<SuratKeluarInsert> = {
			noTemplate: resolvedTemplate,
			noUrut: updatedPenomoran.nomorUrut,
			status: STATUS.REGISTERED,
			updatedBy: userId,
			tanggal: registerDate
		};

		const updated = await updateSuratKeluar({ id, data: updateData, client: tx });
		if (updated) return updated;

		return throwSuratKeluarGuardError({ id, verb: 'register', client: tx });
	});
};

export const revokeSuratKeluarRegisterNumber = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratKeluarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar',
			shouldError: (d) => d.status !== STATUS.REGISTERED,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Surat Keluar belum diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoran.nomorUrut !== current.noUrut) {
			unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap unregister surat keluar dengan nomor urut terakhir terlebih dahulu.'
			);
		}

		const updateData: Partial<SuratKeluarInsert> = {
			noUrut: 0,
			status: STATUS.DRAFT,
			updatedBy: userId
		};

		const updated = await updateSuratKeluar({ id, data: updateData, client: tx });
		if (!updated) {
			return throwSuratKeluarGuardError({ id, verb: 'batalkan nomor', client: tx });
		}

		const latestSurat = await findLatestSuratKeluarByPenomoran({
			penomoranId: current.penomoranId,
			client: tx
		});

		await resolveOrThrow(
			() =>
				decrementPenomoranNomorUrut({
					id: current.penomoranId,
					tanggalTerakhir: latestSurat?.tanggal ?? null,
					client: tx
				}),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		return resolveOrThrow(() => findSuratKeluarById({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar'
		});
	});
};

const formatNomorSuratAgenda = (params: {
	noTemplate: string | null;
	penomoranTemplate: string | null;
	noUrut: number;
	tanggal: string;
	klasifikasiKode: string | null;
	penomoranKode: string | null;
	kodeSkpd: string | null;
	sifat: string | null;
}): string => {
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

export const getSuratKeluarAgenda = async (
	options: SuratKeluarAgendaQuery
): Promise<{ items: SuratKeluarAgendaItem[] }> => {
	const rows = await findManySuratKeluarAgenda({ options });

	const items: SuratKeluarAgendaItem[] = rows.map((row, idx) => ({
		nomorUrut: row.noUrut,
		nomorBerkas: idx + 1,
		alamatPenerima: row.tujuan,
		tanggal: row.tanggal,
		perihal: row.perihal,
		nomorPetunjuk: row.keterangan ?? null,
		nomor: formatNomorSuratAgenda({
			noTemplate: row.noTemplate,
			penomoranTemplate: row.penomoranTemplate,
			noUrut: row.noUrut,
			tanggal: row.tanggal,
			klasifikasiKode: row.kodeKlasifikasi,
			penomoranKode: row.penomoranKode,
			kodeSkpd: row.kodeSkpd,
			sifat: row.sifat
		}),
		id: row.id,
		noUrut: row.noUrut,
		penomoranId: row.penomoranId,
		namaPenomoran: row.namaPenomoran,
		namaJenisNaskah: row.namaJenisNaskah
	}));

	return { items };
};
