import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { AppError, resolveOrThrow, unprocessableEntity, validateOrThrow } from '@core/utils/error';
import { findPegawaiById } from '@modules/umum/pegawai/pegawai.repository';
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
import type { SuratKeluarInsert } from '@modules/umum/surat-keluar/surat-keluar.model';
import {
	deleteSuratKeluar,
	findLatestSuratKeluarByPenomoran,
	findSuratKeluarByIdForUpdate,
	insertSuratKeluar
} from '@modules/umum/surat-keluar/surat-keluar.repository';

import type {
	SuratPengantarAgendaItem,
	SuratPengantarAgendaQuery,
	SuratPengantarInput,
	SuratPengantarInsert,
	SuratPengantarItemInput,
	SuratPengantarItemInsert,
	SuratPengantarTerimaInput,
	SuratPengantarUpdateInput
} from './surat-pengantar.model';
import {
	type CountSuratPengantarOptions,
	countSuratPengantar,
	deleteSuratPengantar,
	deleteSuratPengantarItemsByParentId,
	type FindManySuratPengantarOptions,
	findManySuratPengantar,
	findManySuratPengantarAgenda,
	findSuratPengantarById,
	findSuratPengantarByIdForUpdate,
	insertManySuratPengantarItems,
	insertSuratPengantar,
	updateSuratPengantar
} from './surat-pengantar.repository';

export type GetSuratPengantarListOptions = FindManySuratPengantarOptions & { page?: number };

const formatPangkatSnapshot = (
	pg?: { pangkat: string | null; golongan: string; ruang: string | null } | null
): string | null => {
	if (!pg) return null;
	const gol = pg.ruang ? `${pg.golongan}/${pg.ruang}` : pg.golongan;
	return pg.pangkat ? `${pg.pangkat} (${gol})` : gol;
};

const validatePenomoranSuratKeluar = async (params: {
	penomoranId: string;
	skpdId: string;
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, skpdId, tahun, client = db } = params;
	const penomoran = await resolveOrThrow(() => findPenomoranById({ id: penomoranId, client }), {
		id: penomoranId,
		dataName: 'Penomoran Surat Keluar'
	});

	if (penomoran.kategori !== 'SURAT-KELUAR') {
		throw new AppError({
			errorCode: 'INVALID_PENOMORAN_KATEGORI',
			message: 'Penomoran Surat Pengantar harus menggunakan penomoran berkategori Surat Keluar.',
			statusCode: 422
		});
	}

	if (penomoran.skpdId !== skpdId) {
		throw new AppError({
			errorCode: 'PENOMORAN_SKPD_MISMATCH',
			message: 'SKPD penomoran tidak sesuai dengan SKPD Surat Pengantar.',
			statusCode: 422
		});
	}

	if (penomoran.tahun !== tahun) {
		throw new AppError({
			errorCode: 'PENOMORAN_TAHUN_MISMATCH',
			message: 'Tahun penomoran tidak sesuai dengan tahun tanggal surat.',
			statusCode: 422
		});
	}
};

const resolvePenandatanganSnapshot = async (params: {
	pegawaiTtdId?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	pangkatTtd?: string | null;
	nipTtd?: string | null;
	client?: typeof db | DbTransaction;
}) => {
	const { pegawaiTtdId, namaTtd, jabatanTtd, pangkatTtd, nipTtd, client = db } = params;

	if (pegawaiTtdId) {
		const pg = await resolveOrThrow(() => findPegawaiById({ id: pegawaiTtdId, client }), {
			id: pegawaiTtdId,
			dataName: 'Pegawai Penandatangan'
		});
		return {
			pegawaiTtdId: pg.id,
			namaTtd: namaTtd ?? pg.nama,
			jabatanTtd: jabatanTtd ?? pg.jabatan ?? null,
			pangkatTtd: pangkatTtd ?? formatPangkatSnapshot(pg.pangkatGolongan),
			nipTtd: nipTtd ?? pg.nip ?? null
		};
	}

	if (!namaTtd) {
		return unprocessableEntity(
			'Nama penandatangan wajib diisi bila pegawai tidak dipilih.',
			'NAMA_TTD_REQUIRED'
		);
	}

	return {
		pegawaiTtdId: null,
		namaTtd,
		jabatanTtd: jabatanTtd ?? null,
		pangkatTtd: pangkatTtd ?? null,
		nipTtd: nipTtd ?? null
	};
};

const buildItemInserts = (
	suratPengantarId: string,
	items: SuratPengantarItemInput[]
): SuratPengantarItemInsert[] => {
	return items.map((item, idx) => ({
		suratPengantarId,
		nomorUrut: item.nomorUrut ?? idx + 1,
		uraian: item.uraian,
		banyaknya: item.banyaknya,
		keterangan: item.keterangan ?? null
	}));
};

const buildPerihalFromItems = (items: SuratPengantarItemInput[]): string => {
	const firstUraian = items[0]?.uraian ?? 'Naskah Dinas';
	return `Surat Pengantar: ${firstUraian}`.slice(0, 511);
};

const buildIsiRingkasFromItems = (items: SuratPengantarItemInput[]): string => {
	const summary = items.map((item) => `${item.uraian} (${item.banyaknya})`).join('; ');
	return summary.slice(0, 511);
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

export const getSuratPengantarList = async (options: GetSuratPengantarListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySuratPengantar({ options: { ...findOptions, limit, offset } }),
		countSuratPengantar({ options: { ...findOptions } })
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

export const getSuratPengantarCount = async (options: CountSuratPengantarOptions) => {
	const result = await countSuratPengantar({ options });
	return { count: result };
};

export const getSuratPengantarById = async (id: string) => {
	return resolveOrThrow(() => findSuratPengantarById({ id }), { id, dataName: 'Surat Pengantar' });
};

export const createSuratPengantar = async (data: SuratPengantarInput, userId: string) => {
	return db.transaction(async (tx) => {
		const tahun = parseInt(data.tanggal.split('-')[0], 10);

		await validatePenomoranSuratKeluar({
			penomoranId: data.penomoranId,
			skpdId: data.skpdId,
			tahun,
			client: tx
		});

		const ttdSnapshot = await resolvePenandatanganSnapshot({
			pegawaiTtdId: data.pegawaiTtdId,
			namaTtd: data.namaTtd,
			jabatanTtd: data.jabatanTtd,
			pangkatTtd: data.pangkatTtd,
			nipTtd: data.nipTtd,
			client: tx
		});

		const suratPengantarData: SuratPengantarInsert = {
			suratKeluarId: null,
			skpdId: data.skpdId,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
			kopSuratId: data.kopSuratId ?? null,
			namaSkpd: data.namaSkpd,
			tanggal: data.tanggal,
			noTemplate: data.noTemplate ?? null,
			noUrut: 0,
			tujuan: data.tujuan,
			tempatTujuan: data.tempatTujuan ?? null,
			tembusan: data.tembusan ?? [],
			perihal: data.perihal?.trim() ? data.perihal.trim() : buildPerihalFromItems(data.items),
			isiRingkas: data.isiRingkas?.trim()
				? data.isiRingkas.trim()
				: buildIsiRingkasFromItems(data.items),
			sifat: data.sifat,
			tahun,
			keterangan: data.keterangan ?? null,
			...ttdSnapshot,
			tempatTtd: data.tempatTtd,
			status: STATUS.DRAFT,
			createdBy: userId,
			updatedBy: userId
		};

		const createdSp = await insertSuratPengantar({ data: suratPengantarData, client: tx });
		await insertManySuratPengantarItems({
			data: buildItemInserts(createdSp.id, data.items),
			client: tx
		});

		return resolveOrThrow(() => findSuratPengantarById({ id: createdSp.id, client: tx }), {
			id: createdSp.id,
			dataName: 'Surat Pengantar'
		});
	});
};

export const modifySuratPengantar = async (
	id: string,
	data: SuratPengantarUpdateInput,
	userId: string
) => {
	return db.transaction(async (tx) => {
		const existingSp = await resolveOrThrow(
			() => findSuratPengantarByIdForUpdate({ id, client: tx }),
			{
				id,
				dataName: 'Surat Pengantar',
				shouldError: (d) => d.status >= STATUS.REGISTERED || d.suratKeluarId !== null,
				errorCode: 'DATA_LOCKED',
				errorMessage: 'Data tidak dapat diubah karena sudah diregister.',
				errorStatusCode: 422
			}
		);

		const nextTanggal = data.tanggal ?? existingSp.tanggal;
		const nextTahun = parseInt(nextTanggal.split('-')[0], 10);
		const nextSkpdId = data.skpdId ?? existingSp.skpdId;
		const nextPenomoranId = data.penomoranId ?? existingSp.penomoranId;

		if (data.penomoranId !== undefined || data.tanggal !== undefined || data.skpdId !== undefined) {
			await validatePenomoranSuratKeluar({
				penomoranId: nextPenomoranId,
				skpdId: nextSkpdId,
				tahun: nextTahun,
				client: tx
			});
		}

		const spUpdate: Partial<SuratPengantarInsert> = { tahun: nextTahun, updatedBy: userId };
		if (data.skpdId !== undefined) spUpdate.skpdId = data.skpdId;
		if (data.penomoranId !== undefined) spUpdate.penomoranId = data.penomoranId;
		if (data.klasifikasiId !== undefined) spUpdate.klasifikasiId = data.klasifikasiId;
		if (data.kopSuratId !== undefined) spUpdate.kopSuratId = data.kopSuratId;
		if (data.namaSkpd !== undefined) spUpdate.namaSkpd = data.namaSkpd;
		if (data.tanggal !== undefined) spUpdate.tanggal = data.tanggal;
		if (data.noTemplate !== undefined) spUpdate.noTemplate = data.noTemplate;
		if (data.tujuan !== undefined) spUpdate.tujuan = data.tujuan;
		if (data.tempatTujuan !== undefined) spUpdate.tempatTujuan = data.tempatTujuan;
		if (data.tembusan !== undefined) spUpdate.tembusan = data.tembusan;
		if (data.sifat !== undefined) spUpdate.sifat = data.sifat;
		if (data.keterangan !== undefined) spUpdate.keterangan = data.keterangan;
		if (data.tempatTtd !== undefined) spUpdate.tempatTtd = data.tempatTtd;
		if (data.perihal !== undefined) {
			spUpdate.perihal = data.perihal?.trim()
				? data.perihal.trim()
				: data.items
					? buildPerihalFromItems(data.items)
					: existingSp.perihal;
		}
		if (data.isiRingkas !== undefined) {
			spUpdate.isiRingkas = data.isiRingkas?.trim()
				? data.isiRingkas.trim()
				: data.items
					? buildIsiRingkasFromItems(data.items)
					: existingSp.isiRingkas;
		}

		if (data.pegawaiTtdId !== undefined) {
			const ttdSnapshot = await resolvePenandatanganSnapshot({
				pegawaiTtdId: data.pegawaiTtdId,
				namaTtd: data.namaTtd,
				jabatanTtd: data.jabatanTtd,
				pangkatTtd: data.pangkatTtd,
				nipTtd: data.nipTtd,
				client: tx
			});
			Object.assign(spUpdate, ttdSnapshot);
		} else {
			if (data.namaTtd !== undefined) {
				if (data.namaTtd === null) {
					return unprocessableEntity('Nama penandatangan wajib diisi.', 'NAMA_TTD_REQUIRED');
				}
				spUpdate.namaTtd = data.namaTtd;
			}
			if (data.jabatanTtd !== undefined) spUpdate.jabatanTtd = data.jabatanTtd;
			if (data.pangkatTtd !== undefined) spUpdate.pangkatTtd = data.pangkatTtd;
			if (data.nipTtd !== undefined) spUpdate.nipTtd = data.nipTtd;
		}

		await resolveOrThrow(() => updateSuratPengantar({ id, data: spUpdate, client: tx }), {
			id,
			dataName: 'Surat Pengantar'
		});

		if (data.items !== undefined) {
			await deleteSuratPengantarItemsByParentId({ suratPengantarId: id, client: tx });
			await insertManySuratPengantarItems({ data: buildItemInserts(id, data.items), client: tx });
		}

		return resolveOrThrow(() => findSuratPengantarById({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar'
		});
	});
};

export const removeSuratPengantar = async (id: string) => {
	return db.transaction(async (tx) => {
		const deleted = await deleteSuratPengantar({
			id,
			query: { lt: { status: STATUS.REGISTERED }, onlyUnregistered: true },
			client: tx
		});
		if (deleted) return { deleted: true };

		return validateOrThrow(() => findSuratPengantarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar',
			shouldLock: (check) =>
				!!check && (check.status >= STATUS.REGISTERED || check.suratKeluarId !== null),
			lockedMessage:
				'Data tidak dapat dihapus karena sudah diregister di Surat Keluar. Batalkan nomor terlebih dahulu.'
		});
	});
};

export const assignSuratPengantarRegisterNumber = async (id: string, userId: string) => {
	return db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratPengantarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar',
			shouldError: (d) => d.status === STATUS.REGISTERED || d.suratKeluarId !== null,
			errorCode: 'ALREADY_REGISTERED',
			errorMessage: 'Surat Pengantar sudah diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoran.kategori !== 'SURAT-KELUAR') {
			return unprocessableEntity(
				'Penomoran Surat Pengantar harus menggunakan penomoran berkategori Surat Keluar.',
				'INVALID_PENOMORAN_KATEGORI'
			);
		}

		if (penomoran.tanggalTerakhir && current.tanggal < penomoran.tanggalTerakhir) {
			return unprocessableEntity(
				`Tanggal surat (${current.tanggal}) tidak boleh lebih kecil dari tanggal surat terakhir yang diregister (${penomoran.tanggalTerakhir}).`
			);
		}

		const detail = await findSuratPengantarById({ id, client: tx });
		const resolvedTemplate = resolveTemplatePenomoran({
			documentTemplate: current.noTemplate,
			penomoranTemplate: penomoran.template,
			context: {
				tanggal: current.tanggal,
				klasifikasiKode: detail?.klasifikasi?.kode,
				kode: penomoran.kode,
				kodeSkpd: penomoran.kodeSkpd,
				sifat: detail?.sifat
			}
		});

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: current.tanggal, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		const suratKeluarData: SuratKeluarInsert = {
			skpdId: current.skpdId,
			penomoranId: current.penomoranId,
			kategori: 'SURAT-KELUAR',
			klasifikasiId: current.klasifikasiId,
			namaSkpd: current.namaSkpd,
			tanggal: current.tanggal,
			noTemplate: resolvedTemplate,
			noUrut: updatedPenomoran.nomorUrut,
			tujuan: current.tujuan,
			tembusan: current.tembusan,
			perihal: current.perihal,
			isiRingkas: current.isiRingkas,
			sifat: current.sifat,
			tahun: current.tahun,
			keterangan: current.keterangan,
			status: STATUS.REGISTERED,
			createdBy: current.createdBy,
			updatedBy: userId
		};

		const createdSuratKeluar = await insertSuratKeluar({ data: suratKeluarData, client: tx });

		await resolveOrThrow(
			() =>
				updateSuratPengantar({
					id,
					data: {
						suratKeluarId: createdSuratKeluar.id,
						noTemplate: resolvedTemplate,
						noUrut: updatedPenomoran.nomorUrut,
						status: STATUS.REGISTERED,
						updatedBy: userId
					},
					client: tx
				}),
			{ id, dataName: 'Surat Pengantar' }
		);

		return resolveOrThrow(() => findSuratPengantarById({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar'
		});
	});
};

export const revokeSuratPengantarRegisterNumber = async (id: string, userId: string) => {
	return db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratPengantarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar',
			shouldError: (d) => d.status !== STATUS.REGISTERED || !d.suratKeluarId,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Surat Pengantar belum diregister.',
			errorStatusCode: 422
		});

		const suratKeluarId = current.suratKeluarId as string;
		const skRow = await resolveOrThrow(
			() => findSuratKeluarByIdForUpdate({ id: suratKeluarId, client: tx }),
			{ id: suratKeluarId, dataName: 'Surat Keluar' }
		);

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: skRow.penomoranId, client: tx }),
			{ id: skRow.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoran.nomorUrut !== skRow.noUrut) {
			return unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap unregister surat keluar dengan nomor urut terakhir terlebih dahulu.'
			);
		}

		// Lepas FK surat_keluar_id lebih dulu (ON DELETE RESTRICT),
		// sehingga deleteSuratKeluar dengan guard default NOT EXISTS dapat menghapus baris register.
		await resolveOrThrow(
			() =>
				updateSuratPengantar({
					id,
					data: { suratKeluarId: null, noUrut: 0, status: STATUS.DRAFT, updatedBy: userId },
					client: tx
				}),
			{ id, dataName: 'Surat Pengantar' }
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

		return resolveOrThrow(() => findSuratPengantarById({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar'
		});
	});
};

export const recordSuratPengantarTerima = async (
	id: string,
	data: SuratPengantarTerimaInput,
	userId: string
) => {
	return db.transaction(async (tx) => {
		const spRow = await resolveOrThrow(() => findSuratPengantarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar',
			shouldError: (d) => d.status !== STATUS.REGISTERED || d.suratKeluarId === null,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Tanda terima hanya dapat dicatat pada Surat Pengantar yang sudah diregister.',
			errorStatusCode: 422
		});

		if (data.tanggalTerima < spRow.tanggal) {
			return unprocessableEntity(
				`Tanggal terima (${data.tanggalTerima}) tidak boleh lebih kecil dari tanggal surat (${spRow.tanggal}).`,
				'INVALID_TANGGAL_TERIMA'
			);
		}

		await resolveOrThrow(
			() =>
				updateSuratPengantar({
					id,
					data: {
						tanggalTerima: data.tanggalTerima,
						namaPenerima: data.namaPenerima,
						jabatanPenerima: data.jabatanPenerima ?? null,
						nipPenerima: data.nipPenerima ?? null,
						kontakPenerima: data.kontakPenerima ?? null,
						catatanTerima: data.catatanTerima ?? null,
						updatedBy: userId
					},
					client: tx
				}),
			{ id, dataName: 'Surat Pengantar' }
		);

		return resolveOrThrow(() => findSuratPengantarById({ id, client: tx }), {
			id,
			dataName: 'Surat Pengantar'
		});
	});
};

export const getSuratPengantarAgenda = async (
	options: SuratPengantarAgendaQuery
): Promise<{ items: SuratPengantarAgendaItem[] }> => {
	const rows = await findManySuratPengantarAgenda({ options });

	const items: SuratPengantarAgendaItem[] = rows.map((row, idx) => ({
		id: row.id,
		suratKeluarId: row.suratKeluarId,
		nomorUrut: row.noUrut,
		noUrut: row.noUrut,
		nomorBerkas: idx + 1,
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
		tanggal: row.tanggal,
		tujuan: row.tujuan,
		tempatTujuan: row.tempatTujuan,
		perihal: row.perihal,
		nomorPetunjuk: row.keterangan ?? null,
		sifat: row.sifat,
		namaTtd: row.namaTtd,
		tanggalTerima: row.tanggalTerima,
		namaPenerima: row.namaPenerima,
		jumlahItem: Number(row.jumlahItem),
		penomoranId: row.penomoranId,
		namaPenomoran: row.namaPenomoran,
		namaJenisNaskah: row.namaJenisNaskah
	}));

	return { items };
};
