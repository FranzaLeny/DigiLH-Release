import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import { resolveOrThrow, unprocessableEntity } from '@core/utils/error';
import {
	decrementPenomoranNomorUrut,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import {
	formatNomorSuratAgenda,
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
	SuratPengantarTerimaInput
} from './surat-pengantar.model';
import {
	findManySuratPengantarAgenda,
	findSuratPengantarById,
	findSuratPengantarByIdForUpdate,
	updateSuratPengantar
} from './surat-pengantar.repository';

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
