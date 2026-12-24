import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { getCurrentYear } from '@core/utils/date';
import { forbidden, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { findPegawaiById } from '@modules/umum/pegawai/pegawai.repository';
import {
	findPerjalananDinasById,
	updatePerjalananDinas
} from '@modules/umum/perjalanan-dinas/perjalanan-dinas.repository';
import { formatPangkat } from '@modules/umum/perjalanan-dinas/perjalanan-dinas-laporan.service';
import { findSkpdById } from '@modules/umum/skpd/skpd.repository';

import type {
	GenerateNotaDinasDariPdInput,
	NotaDinasPdDraftSuggestion,
	NotaDinasPdInput,
	NotaDinasPdInsert,
	NotaDinasPdPelaksanaInput,
	NotaDinasPdUpdateInput
} from './nota-dinas-pd.model';
import {
	type CountNotaDinasPdOptions,
	countNotaDinasPd,
	deleteNotaDinasPd,
	deleteNotaDinasPdPelaksanaByParentId,
	type FindManyNotaDinasPdOptions,
	findActiveSuratKeluarPenomoranBySkpdIds,
	findManyNotaDinasPd,
	findNotaDinasPdById,
	findNotaDinasPdByIdForUpdate,
	findPelaksanaByNotaDinasPdId,
	findRkaSubGiatSummaryByAktifId,
	insertManyNotaDinasPdPelaksana,
	insertNotaDinasPd,
	updateNotaDinasPd
} from './nota-dinas-pd.repository';
import { filterDasarNotaDinas, generateNotaDinasWithGemini } from './nota-dinas-pd-ai.service';
import {
	checkNotaDinasOverlap,
	resolveAllowedPenomoranSkpdIds,
	validatePenomoranNotaDinas
} from './nota-dinas-pd-register.service';

export type GetNotaDinasPdListOptions = FindManyNotaDinasPdOptions & { page?: number };

const resolvePenandatanganSuggestion = async (params: {
	pegawaiTtdId?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	pangkatTtd?: string | null;
	nipTtd?: string | null;
}) => {
	const { pegawaiTtdId, namaTtd, jabatanTtd, pangkatTtd, nipTtd } = params;
	if (!pegawaiTtdId) {
		return {
			pegawaiTtdId: null,
			namaTtd: namaTtd?.trim() ?? '',
			jabatanTtd: jabatanTtd ?? null,
			pangkatTtd: pangkatTtd ?? null,
			nipTtd: nipTtd ?? null
		};
	}

	const pegawaiRow = await resolveOrThrow(() => findPegawaiById({ id: pegawaiTtdId }), {
		id: pegawaiTtdId,
		dataName: 'Pegawai Penandatangan'
	});

	return {
		pegawaiTtdId: pegawaiRow.id,
		namaTtd: namaTtd?.trim() || pegawaiRow.nama,
		jabatanTtd: jabatanTtd ?? pegawaiRow.jabatan ?? null,
		pangkatTtd: pangkatTtd ?? formatPangkat(pegawaiRow.pangkatGolongan) ?? null,
		nipTtd: nipTtd ?? pegawaiRow.nip ?? null
	};
};

const buildDefaultPerihal = (maksudPd: string): string =>
	`Nota Dinas Perjalanan Dinas: ${maksudPd.trim() || 'Perjalanan Dinas'}`.slice(0, 511);

const buildDefaultIsiRingkas = (maksudPd: string, tempatTujuan: string): string =>
	`${maksudPd.trim()} ke ${tempatTujuan.trim()}.`.slice(0, 511);

const persistPelaksana = async (params: {
	notaDinasPdId: string;
	pelaksana: NotaDinasPdPelaksanaInput[];
	client: DbTransaction;
}) => {
	const { notaDinasPdId, pelaksana, client } = params;
	const rows = pelaksana.map((p, idx) => ({
		notaDinasPdId,
		nomorUrut: p.nomorUrut ?? idx + 1,
		eselon: p.eselon ?? 6,
		pegawaiId: p.pegawaiId ?? null,
		nama: p.nama,
		nip: p.nip ?? null,
		pangkatGol: p.pangkatGol ?? null,
		jabatan: p.jabatan,
		unitKerja: p.unitKerja,
		tanggalLahir: p.tanggalLahir ?? null,
		jenisPegawai: p.jenisPegawai,
		keterangan: p.keterangan ?? null,
		isPengikut: p.isPengikut ?? 0
	}));
	await insertManyNotaDinasPdPelaksana({ data: rows, client });
};

export const getNotaDinasPdList = async (options: GetNotaDinasPdListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyNotaDinasPd({ options: { ...findOptions, limit, offset } }),
		countNotaDinasPd({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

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

export const getNotaDinasPdCount = async (options: CountNotaDinasPdOptions) => {
	const result = await countNotaDinasPd({ options });
	return { count: result };
};

export const getOpsiPenomoranNotaDinas = async (params: { skpdId: string; tahun: number }) => {
	const { skpdId, tahun } = params;
	const hierarchy = await resolveAllowedPenomoranSkpdIds({ targetSkpdId: skpdId });
	const items = await findActiveSuratKeluarPenomoranBySkpdIds({
		skpdIds: hierarchy.allowedSkpdIds,
		tahun
	});

	const ownItem = items.find((item) => item.skpdId === hierarchy.targetSkpd.id);
	const parentItem = hierarchy.parentSkpdId
		? items.find((item) => item.skpdId === hierarchy.parentSkpdId)
		: undefined;

	return {
		items,
		defaultPenomoranId: ownItem?.id ?? parentItem?.id ?? null,
		isSubOpd: hierarchy.isSubOpd,
		parentSkpdId: hierarchy.parentSkpdId
	};
};

export const getNotaDinasPdById = async (id: string) => {
	return resolveOrThrow(() => findNotaDinasPdById({ id }), {
		id,
		dataName: 'Nota Dinas Perjalanan Dinas'
	});
};

export const createNotaDinasPd = async (data: NotaDinasPdInput, userId: string) => {
	const { pelaksana, ...rest } = data;
	const tanggal = rest.tanggal ?? null;
	const tahun = tanggal ? parseInt(tanggal.split('-')[0], 10) : (rest.tahun ?? getCurrentYear());

	return db.transaction(async (tx) => {
		await validatePenomoranNotaDinas({
			penomoranId: data.penomoranId,
			skpdId: data.skpdId,
			tahun,
			client: tx
		});

		const pegawaiIds = pelaksana.map((p) => p.pegawaiId).filter((pid): pid is string => !!pid);
		await checkNotaDinasOverlap({
			pegawaiIds,
			tanggalBerangkat: data.tanggalBerangkat,
			tanggalPulang: data.tanggalPulang,
			excludePerjalananDinasId: data.perjalananDinasId,
			client: tx
		});

		const insertData: NotaDinasPdInsert = {
			...rest,
			tanggal,
			tahun,
			noUrut: 0,
			tembusan: rest.tembusan ?? [],
			perihal: rest.perihal?.trim() || buildDefaultPerihal(data.maksudPd),
			isiRingkas: rest.isiRingkas?.trim() || buildDefaultIsiRingkas(data.maksudPd, data.tempatTujuan),
			status: STATUS.DRAFT,
			namaTtd: data.namaTtd?.trim() ?? '',
			createdBy: userId,
			updatedBy: userId
		};

		const created = await insertNotaDinasPd({ data: insertData, client: tx });
		await persistPelaksana({ notaDinasPdId: created.id, pelaksana, client: tx });

		if (data.perjalananDinasId) {
			await updatePerjalananDinas({
				id: data.perjalananDinasId,
				data: { notaDinasPdId: created.id, updatedBy: userId },
				client: tx
			});
		}

		return resolveOrThrow(() => findNotaDinasPdById({ id: created.id, client: tx }), {
			id: created.id,
			dataName: 'Nota Dinas Perjalanan Dinas'
		});
	});
};

export const modifyNotaDinasPd = async (
	id: string,
	data: NotaDinasPdUpdateInput,
	session: SessionUser
) => {
	const { pelaksana, ...rest } = data;
	const ownerQuery = session.hasPermission ? {} : { createdBy: session.userId };

	return db.transaction(async (tx) => {
		const existing = await resolveOrThrow(() => findNotaDinasPdByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas',
			shouldError: (d) => d.status >= STATUS.REGISTERED || d.suratKeluarId !== null,
			errorCode: 'DATA_LOCKED',
			errorMessage: 'Nota Dinas tidak dapat diubah karena sudah diregister.',
			errorStatusCode: 422
		});

		if (!session.hasPermission && existing.createdBy !== session.userId) {
			return forbidden();
		}

		const nextTanggal = rest.tanggal !== undefined ? rest.tanggal : existing.tanggal;
		const nextTahun = nextTanggal
			? parseInt(nextTanggal.split('-')[0], 10)
			: (rest.tahun ?? existing.tahun);
		const nextSkpdId = rest.skpdId ?? existing.skpdId;
		const nextPenomoranId = rest.penomoranId ?? existing.penomoranId;

		if (rest.penomoranId !== undefined || rest.tanggal !== undefined || rest.skpdId !== undefined) {
			await validatePenomoranNotaDinas({
				penomoranId: nextPenomoranId,
				skpdId: nextSkpdId,
				tahun: nextTahun,
				client: tx
			});
		}

		const nextTanggalBerangkat = rest.tanggalBerangkat ?? existing.tanggalBerangkat;
		const nextTanggalPulang = rest.tanggalPulang ?? existing.tanggalPulang;
		const targetPelaksana =
			pelaksana ?? (await findPelaksanaByNotaDinasPdId({ notaDinasPdId: id, client: tx }));
		const pegawaiIds = targetPelaksana.map((p) => p.pegawaiId).filter((pid): pid is string => !!pid);
		await checkNotaDinasOverlap({
			pegawaiIds,
			tanggalBerangkat: nextTanggalBerangkat,
			tanggalPulang: nextTanggalPulang,
			excludeNotaDinasId: id,
			excludePerjalananDinasId: rest.perjalananDinasId ?? existing.perjalananDinasId,
			client: tx
		});

		const nextMaksudPd = rest.maksudPd ?? existing.maksudPd;
		const nextTempatTujuan = rest.tempatTujuan ?? existing.tempatTujuan;
		const { perihal, isiRingkas, namaTtd, ...cleanRest } = rest;

		const updateData: Partial<NotaDinasPdInsert> = {
			...cleanRest,
			...(perihal !== undefined
				? { perihal: perihal?.trim() || buildDefaultPerihal(nextMaksudPd) }
				: {}),
			...(isiRingkas !== undefined
				? { isiRingkas: isiRingkas?.trim() || buildDefaultIsiRingkas(nextMaksudPd, nextTempatTujuan) }
				: {}),
			...(namaTtd ? { namaTtd: namaTtd.trim() } : {}),
			tahun: nextTahun,
			updatedBy: session.userId
		};

		await resolveOrThrow(
			() =>
				updateNotaDinasPd({
					id,
					data: updateData,
					query: { ...ownerQuery, lt: { status: STATUS.REGISTERED }, onlyUnregistered: true },
					client: tx
				}),
			{ id, dataName: 'Nota Dinas Perjalanan Dinas' }
		);

		if (pelaksana !== undefined) {
			await deleteNotaDinasPdPelaksanaByParentId({ notaDinasPdId: id, client: tx });
			await persistPelaksana({ notaDinasPdId: id, pelaksana, client: tx });
		}

		return resolveOrThrow(() => findNotaDinasPdById({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas'
		});
	});
};

export const removeNotaDinasPd = async (id: string, session: SessionUser) => {
	const ownerQuery = session.hasPermission ? {} : { createdBy: session.userId };

	return db.transaction(async (tx) => {
		const deleted = await deleteNotaDinasPd({
			id,
			query: { ...ownerQuery, lt: { status: STATUS.REGISTERED }, onlyUnregistered: true },
			client: tx
		});
		if (deleted) return { deleted: true };

		return validateOrThrow(() => findNotaDinasPdByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Nota Dinas Perjalanan Dinas',
			shouldLock: (check) =>
				Boolean(
					check &&
						(check.status >= STATUS.REGISTERED ||
							check.suratKeluarId !== null ||
							(!session.hasPermission && check.createdBy !== session.userId))
				),
			lockedMessage: (check) =>
				!session.hasPermission && check.createdBy !== session.userId
					? 'Anda tidak memiliki akses untuk menghapus Nota Dinas ini.'
					: 'Nota Dinas tidak dapat dihapus karena sudah diregister di Surat Keluar. Batalkan nomor terlebih dahulu.',
			lockedStatusCode: (check) =>
				!session.hasPermission && check.createdBy !== session.userId ? 403 : 422
		});
	});
};

export const generateNotaDinasDariPd = async (
	input: GenerateNotaDinasDariPdInput
): Promise<NotaDinasPdDraftSuggestion> => {
	const pd = await resolveOrThrow(() => findPerjalananDinasById({ id: input.perjalananDinasId }), {
		id: input.perjalananDinasId,
		dataName: 'Perjalanan Dinas'
	});

	const targetSkpd = await resolveOrThrow(() => findSkpdById({ id: pd.skpdId }), {
		id: pd.skpdId,
		dataName: 'SKPD'
	});
	const tahun = parseInt(pd.tanggal.split('-')[0], 10);

	const referensiRka = pd.subBlId
		? await findRkaSubGiatSummaryByAktifId({ rkaSubGiatAktifId: pd.subBlId })
		: null;
	const kodeKegiatan = referensiRka?.kodeGiat ?? null;
	const namaKegiatan = referensiRka ? referensiRka.namaGiat || referensiRka.namaSubGiat : null;
	const kodeSubGiat = referensiRka?.kodeSubGiat ?? null;
	const namaSubGiat = referensiRka?.namaSubGiat ?? null;
	const pembebananKegiatan = referensiRka?.pembebananKegiatan ?? null;
	const sumberDana = referensiRka?.sumberDana ?? null;
	let maksudPd = [pd.maksudPd, pd.maksudPdLanjutan].filter(Boolean).join(' ');

	const pelaksana: NotaDinasPdPelaksanaInput[] = (pd.pelaksana ?? []).map((p, idx) => ({
		nomorUrut: p.nomorUrut ?? idx + 1,
		eselon: p.eselon ?? 6,
		pegawaiId: p.pegawaiId ?? null,
		nama: p.nama,
		nip: p.nip ?? null,
		pangkatGol: p.pangkatGol ?? null,
		jabatan: p.jabatan,
		unitKerja: p.unitKerja,
		tanggalLahir: p.tanggalLahir ?? null,
		jenisPegawai: p.jenisPegawai,
		keterangan: p.keterangan ?? null,
		isPengikut: p.isPengikut ?? 0
	}));

	const dasarList = filterDasarNotaDinas((pd.dasar ?? []).map((d) => d.dasar));
	let dasar = [
		dasarList.length > 0
			? dasarList.join('; ')
			: `DPA/DPPA ${targetSkpd.nama} Tahun Anggaran ${tahun}`
	];

	let perihal = buildDefaultPerihal(maksudPd);
	let tempatTujuan = pd.tempatTujuan;
	let latarBelakangKinerja = `Dalam rangka menyukseskan kinerja kegiatan ${namaKegiatan ?? 'pelaksanaan tugas kedinasan'} guna mendukung visi dan misi ${targetSkpd.nama}, telah dianggarkan perjalanan dinas dalam DPA/DPPA-SKPD Tahun Anggaran ${tahun}.`;
	let latarBelakangMasalah =
		'Diperlukan pelaksanaan perjalanan dinas sesuai substansi kegiatan guna membantu penyelesaian permasalahan teknis OPD serta mendukung pencapaian agenda pembangunan daerah sesuai RPJMD 2023-2027.';
	let hasilDiharapkan = [
		`Terlaksananya ${maksudPd};`,
		'Diperolehnya data, informasi, dan rekomendasi teknis tindak lanjut bagi pimpinan.'
	];
	const pernyataanDana =
		'Masih tersedianya dana dalam kegiatan sehingga perjalanan dinas dapat dilaksanakan secara efisien, efektif, akuntabel dan wajar.';

	if (input.gunakanAi !== false) {
		const aiResult = await generateNotaDinasWithGemini({
			namaSkpd: targetSkpd.nama,
			namaKegiatan,
			dasar: dasarList.length > 0 ? dasarList : dasar,
			tanggalBerangkat: pd.tanggalBerangkat,
			tanggalPulang: pd.tanggalPulang,
			jumlahHari: pd.jumlahHari,
			tempatTujuan: pd.tempatTujuan,
			maksudPd,
			pembebananKegiatan,
			sumberDana,
			kodeRekening: pd.kodeRekening ?? null,
			pelaksana,
			referensiRka
		});
		perihal = aiResult.perihal;
		dasar = [aiResult.dasar];
		tempatTujuan = aiResult.tempatTujuan.slice(0, 255);
		maksudPd = aiResult.maksudPd;
		latarBelakangKinerja = aiResult.latarBelakangKinerja;
		latarBelakangMasalah = aiResult.latarBelakangMasalah;
		hasilDiharapkan = aiResult.hasilDiharapkan;
	}

	const ttdSnapshot = await resolvePenandatanganSuggestion({
		pegawaiTtdId: pd.pegawaiTtdId ?? null,
		namaTtd: pd.namaTtd,
		jabatanTtd: pd.jabatanTtd,
		pangkatTtd: pd.pangkatTtd,
		nipTtd: pd.nipTtd
	});

	return {
		perjalananDinasId: pd.id,
		skpdId: pd.skpdId,
		namaSkpd: targetSkpd.nama,
		klasifikasiId: pd.klasifikasiId,
		kopSuratId: pd.kopSuratId ?? null,
		tanggal: null,
		tujuanSurat: [`Kepala ${targetSkpd.nama}`],
		tembusan: [],
		perihal,
		isiRingkas: buildDefaultIsiRingkas(maksudPd, pd.tempatTujuan),
		dasar,
		kodeKegiatan,
		namaKegiatan,
		kodeSubGiat,
		namaSubGiat,
		latarBelakangKinerja,
		latarBelakangMasalah,
		hasilDiharapkan,
		pernyataanDana,
		tanggalBerangkat: pd.tanggalBerangkat,
		tanggalPulang: pd.tanggalPulang,
		jumlahHari: pd.jumlahHari,
		tempatTujuan,
		maksudPd,
		subBlId: pd.subBlId ?? null,
		akunId: pd.akunId ?? null,
		pembebananKegiatan,
		sumberDana,
		kodeRekening: pd.kodeRekening ?? null,
		tempatTtd: pd.tempatTtd ?? 'Lewoleba',
		...ttdSnapshot,
		pelaksana,
		referensiRka
	};
};
