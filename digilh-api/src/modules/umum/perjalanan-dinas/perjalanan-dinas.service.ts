import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { forbidden, resolveOrThrow, validateOrThrow } from '@core/utils/error';
import type { PerjalananDinasInput, PerjalananDinasUpdate } from '@modules/schema';
import {
	findNotaDinasPdById,
	updateNotaDinasPd
} from '@modules/umum/nota-dinas-pd/nota-dinas-pd.repository';
import { generatePerjalananDinasWithGemini } from '@modules/umum/nota-dinas-pd/nota-dinas-pd-ai.service';
import { findSkpdById } from '@modules/umum/skpd/skpd.repository';
import { assertSkpdPaOrKpa } from '@modules/umum/skpd/skpd.service';
import { WC_NO } from '@/core/constants/surat';
import type { SessionUser } from '@/core/middlewares/auth';

import type { PerjalananDinasRekapItem, PerjalananDinasRekapQuery } from './perjalanan-dinas.model';
import {
	type CountPerjalananDinasOptions,
	countPerjalananDinas,
	deletePdDasarByPdId,
	deletePdPelaksanaByPdId,
	deletePdTujuanByPdId,
	deletePerjalananDinas,
	type FindManyPerjalananDinasOptions,
	findManyPerjalananDinas,
	findPerjalananDinasById,
	insertPdDasar,
	insertPdPelaksana,
	insertPdTujuan,
	insertPerjalananDinas,
	updatePerjalananDinas
} from './perjalanan-dinas.repository';
import { fillNomorSurat, formatPangkat } from './perjalanan-dinas-laporan.service';
import {
	findManyPelaksana,
	findPdReportByPelaksana
} from './perjalanan-dinas-pelaksana.repository';
import { findManyPerjalananDinasRekap } from './perjalanan-dinas-register.repository';

export type GetPerjalananDinasListOptions = FindManyPerjalananDinasOptions & { page?: number };

export const getPerjalananDinasList = async (options: GetPerjalananDinasListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyPerjalananDinas({ options: { ...findOptions, limit, offset } }),
		countPerjalananDinas({ options: { ...findOptions } })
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

export const getPerjalananDinasCount = async (options: CountPerjalananDinasOptions) => {
	const result = await countPerjalananDinas({ options });
	return { count: result };
};

export const getPerjalananDinasById = async (id: string) => {
	return resolveOrThrow(() => findPerjalananDinasById({ id }), { id, dataName: 'Perjalanan Dinas' });
};

export const createPerjalananDinas = async (data: PerjalananDinasInput, userId: string) => {
	const { dasar, tujuan, pelaksana, ...rest } = data;

	return db.transaction(async (tx) => {
		await assertSkpdPaOrKpa({ skpdId: rest.skpdId, contextLabel: 'Perjalanan Dinas', client: tx });

		const perjalananDinasResult = await insertPerjalananDinas({
			data: {
				...rest,
				createdBy: userId,
				updatedBy: userId,
				status: STATUS.DRAFT,
				spdStatus: STATUS.DRAFT
			},
			client: tx
		});

		const pelaksanaData = pelaksana?.map((p) => ({
			...p,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));
		const dasarData = dasar?.map((d) => ({
			dasar: d,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));
		const tujuanData = tujuan?.map((t) => ({
			tujuan: t,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));

		const [pelaksanaResult, dasarResult, tujuanResult] = await Promise.all([
			pelaksanaData?.length ? insertPdPelaksana({ data: pelaksanaData, client: tx }) : [],
			dasarData?.length ? insertPdDasar({ data: dasarData, client: tx }) : [],
			tujuanData?.length ? insertPdTujuan({ data: tujuanData, client: tx }) : []
		]);

		if (data.notaDinasPdId) {
			await updateNotaDinasPd({
				id: data.notaDinasPdId,
				data: { perjalananDinasId: perjalananDinasResult.id, updatedBy: userId },
				client: tx
			});
		}

		return {
			...perjalananDinasResult,
			pelaksana: pelaksanaResult,
			dasar: dasarResult,
			tujuan: tujuanResult
		};
	});
};

export const modifyPerjalananDinas = async (
	id: string,
	data: PerjalananDinasUpdate,
	session: SessionUser
) => {
	const { dasar, tujuan, pelaksana, ...rest } = data;

	const hasPepermission = session.hasPermission;
	const statusFields = ['status', 'spdStatus'];
	const userId = session.userId;

	const isStatusUpdate =
		Object.keys(data).length > 0 &&
		Object.keys(rest).every((key) => statusFields.includes(key)) &&
		dasar === undefined &&
		tujuan === undefined &&
		pelaksana === undefined;

	if (rest.skpdId) {
		await assertSkpdPaOrKpa({ skpdId: rest.skpdId, contextLabel: 'Perjalanan Dinas' });
	}

	if (!hasPepermission) {
		const isIllegalStatus =
			(rest.status !== undefined && rest.status !== STATUS.PENDING && rest.status !== STATUS.DRAFT) ||
			(rest.spdStatus !== undefined &&
				rest.spdStatus !== STATUS.PENDING &&
				rest.spdStatus !== STATUS.DRAFT);
		if (isIllegalStatus) {
			return forbidden();
		}
	}

	const query: { createdBy?: string } = hasPepermission ? {} : { createdBy: userId };
	return db.transaction(async (tx) => {
		const perjalananDinasResult = await updatePerjalananDinas({
			id,
			data: { ...rest, updatedBy: session.userId },
			client: tx,
			query:
				isStatusUpdate && hasPepermission
					? query
					: { ...query, lt: { status: STATUS.REGISTERED, spdStatus: STATUS.REGISTERED } }
		});

		if (!perjalananDinasResult) {
			return validateOrThrow(() => findPerjalananDinasById({ id, client: tx }), {
				id,
				dataName: 'Perjalanan Dinas',
				shouldLock: (check) =>
					(!!check &&
						(check.status >= STATUS.REGISTERED ||
							(!!check.withSpd &&
								typeof check.spdStatus === 'number' &&
								check.spdStatus >= STATUS.REGISTERED))) ||
					(!hasPepermission && check.createdBy !== userId),

				lockedMessage: (check) =>
					!hasPepermission && check.createdBy !== userId
						? `anda tidak memiliki hak akses untuk mengubah data ini`
						: `Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat diubah lagi`,
				lockedStatusCode: (check) => (!hasPepermission && check.createdBy !== userId ? 403 : 422)
			});
		}

		const pelaksanaData = pelaksana?.map((p) => ({
			...p,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));
		const dasarData = dasar?.map((d) => ({
			dasar: d,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));
		const tujuanData = tujuan?.map((t) => ({
			tujuan: t,
			createdBy: userId,
			updatedBy: userId,
			perjalananDinasId: perjalananDinasResult.id
		}));

		let pelaksanaResult: { id: string; nama: string }[] = [];
		let dasarResult: { id: string; dasar: string }[] = [];
		let tujuanResult: { id: string; tujuan: string }[] = [];

		if (pelaksanaData !== undefined) {
			await deletePdPelaksanaByPdId({ perjalananDinasId: id, client: tx });
			if (pelaksanaData.length) {
				pelaksanaResult = await insertPdPelaksana({ data: pelaksanaData, client: tx });
			}
		}

		if (dasarData !== undefined) {
			await deletePdDasarByPdId({ perjalananDinasId: id, client: tx });
			if (dasarData.length) {
				dasarResult = await insertPdDasar({ data: dasarData, client: tx });
			}
		}

		if (tujuanData !== undefined) {
			await deletePdTujuanByPdId({ perjalananDinasId: id, client: tx });
			if (tujuanData.length) {
				tujuanResult = await insertPdTujuan({ data: tujuanData, client: tx });
			}
		}

		return {
			...perjalananDinasResult,
			pelaksana: pelaksanaResult,
			dasar: dasarResult,
			tujuan: tujuanResult
		};
	});
};

export const removePerjalananDinas = async (id: string, session: SessionUser) => {
	const hasPepermission = session.hasPermission;
	const userId = session.userId;
	const query: { createdBy?: string } = hasPepermission ? {} : { createdBy: userId };
	return db.transaction(async (tx) => {
		const result = await deletePerjalananDinas({
			id,
			client: tx,
			query: { lt: { status: STATUS.REGISTERED, spdStatus: STATUS.REGISTERED }, ...query }
		});
		if (!result) {
			return validateOrThrow(() => findPerjalananDinasById({ id, client: tx }), {
				id,
				dataName: 'Perjalanan Dinas',
				shouldLock: (check) =>
					(!!check && check.status >= STATUS.REGISTERED) ||
					(!!check &&
						!!check.withSpd &&
						typeof check.spdStatus === 'number' &&
						check.spdStatus >= STATUS.REGISTERED) ||
					(!hasPepermission && check.createdBy !== userId),
				lockedMessage: (check) =>
					!hasPepermission && check.createdBy !== userId
						? `anda tidak memiliki hak akses untuk mengubah data ini`
						: `Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat dihapus lagi`,
				lockedStatusCode: (check) => (!hasPepermission && check.createdBy !== userId ? 403 : 422)
			});
		}

		await Promise.all([
			deletePdPelaksanaByPdId({ perjalananDinasId: id, client: tx }),
			deletePdDasarByPdId({ perjalananDinasId: id, client: tx }),
			deletePdTujuanByPdId({ perjalananDinasId: id, client: tx })
		]);

		return { deleted: true };
	});
};

export const getPerjalananDinasReportByPelaksana = async (options: {
	tanggalMulai: string;
	tanggalAkhir: string;
	status?: number | number[];
	skpdId?: string | string[];
}) => {
	const data = await findPdReportByPelaksana({ options });
	return { items: data };
};

export const getManyPelaksana = async (params: {
	pegawaiIds?: string | string[];
	tanggalBerangkat?: string;
	tanggalPulang?: string;
	excludeId?: string;
	skpdId?: string;
}) => {
	const data = await findManyPelaksana(params);
	return { items: data };
};

export const getPerjalananDinasRekap = async (options: PerjalananDinasRekapQuery) => {
	const rows = await findManyPerjalananDinasRekap({ options });
	const grouped = new Map<string, PerjalananDinasRekapItem>();

	for (const row of rows) {
		const key = row.pegawaiId ?? `${row.nama}|${row.nip ?? ''}`;
		let group = grouped.get(key);
		if (!group) {
			const formattedPangkat = formatPangkat({
				pangkat: row.pangkat,
				golongan: row.golongan,
				ruang: row.ruang
			});

			group = {
				id: key,
				pegawaiId: row.pegawaiId,
				nama: row.nama,
				nip: row.nip,
				jabatan: row.jabatan,
				pangkatGol: formattedPangkat,
				jenisPegawai: row.jenisPegawai,
				totalPerjalanan: 0,
				totalHari: 0,
				perjalanan: []
			};
			grouped.set(key, group);
		}

		const nomorSt =
			row.status === STATUS.REGISTERED ? fillNomorSurat(row.noTemplate, row.noUrut, WC_NO) : null;
		const nomorSpd =
			row.withSpd === 1 && row.spdStatus === STATUS.REGISTERED
				? fillNomorSurat(row.spdNoTemplate, row.spdNoUrut, WC_NO)
				: null;

		group.perjalanan.push({
			id: row.perjalananDinasId,
			nomorSt,
			nomorSpd,
			tanggalSt: row.tanggalSt,
			maksudPd: row.maksudPd,
			tempatTujuan: row.tempatTujuan,
			tanggalBerangkat: row.tanggalBerangkat,
			tanggalPulang: row.tanggalPulang,
			jumlahHari: row.jumlahHari,
			kodeRekening: row.kodeRekening,
			isPengikut: row.isPengikut
		});
		group.totalPerjalanan += 1;
		group.totalHari += row.jumlahHari;
	}

	return { items: Array.from(grouped.values())?.sort((a, b) => b.totalHari - a.totalHari) };
};

export const generatePerjalananDinasDariNotaDinas = async (input: {
	notaDinasPdId: string;
	gunakanAi?: boolean;
}) => {
	const nd = await resolveOrThrow(() => findNotaDinasPdById({ id: input.notaDinasPdId }), {
		id: input.notaDinasPdId,
		dataName: 'Nota Dinas Perjalanan Dinas'
	});

	const pelaksana = nd.pelaksana.map((p, idx) => ({
		nomorUrut: p.nomorUrut ?? idx + 1,
		eselon: p.eselon ?? 6,
		jenisPegawai: p.jenisPegawai,
		nama: p.nama,
		nip: p.nip ?? null,
		pangkatGol: p.pangkatGol ?? null,
		jabatan: p.jabatan,
		unitKerja: p.unitKerja,
		tanggalLahir: p.tanggalLahir ?? null,
		keterangan: p.keterangan ?? null,
		isPengikut: p.isPengikut ?? 0,
		pegawaiId: p.pegawaiId ?? null
	}));

	let maksudPd = nd.maksudPd;
	let dasar = nd.dasar;
	let tujuan = nd.hasilDiharapkan;

	if (input.gunakanAi) {
		const aiResult = await generatePerjalananDinasWithGemini({
			namaSkpd: nd.namaSkpd,
			perihal: nd.perihal,
			dasar: nd.dasar,
			hasilDiharapkan: nd.hasilDiharapkan,
			tanggalBerangkat: nd.tanggalBerangkat,
			tanggalPulang: nd.tanggalPulang,
			jumlahHari: nd.jumlahHari,
			tempatTujuan: nd.tempatTujuan,
			maksudPd: nd.maksudPd,
			pelaksana: pelaksana.map((p) => ({ nama: p.nama, jabatan: p.jabatan }))
		});
		maksudPd = aiResult.maksudPd;
		dasar = aiResult.dasar;
		tujuan = aiResult.tujuan;
	}

	const defaultTanggal = new Date().toISOString().split('T')[0];
	const ndSkpd = await findSkpdById({ id: nd.skpdId });
	const resolvedSkpdId = ndSkpd?.isSubUnit === 1 && ndSkpd.skpdId ? ndSkpd.skpdId : nd.skpdId;

	return {
		notaDinasPdId: nd.id,
		skpdId: resolvedSkpdId,
		tahun: nd.tahun,
		klasifikasiId: nd.klasifikasiId,
		kopSuratId: nd.kopSuratId ?? null,
		tanggal: nd.tanggal ?? defaultTanggal,
		tanggalBerangkat: nd.tanggalBerangkat,
		tanggalPulang: nd.tanggalPulang,
		jumlahHari: nd.jumlahHari,
		tempatTujuan: nd.tempatTujuan,
		maksudPd,
		dasar,
		tujuan,
		kodeRekening: nd.kodeRekening ?? null,
		subBlId: nd.subBlId ?? null,
		akunId: nd.akunId ?? null,
		tempatTtd: nd.tempatTtd,
		pegawaiTtdId: nd.pegawaiTtdId ?? null,
		namaTtd: nd.namaTtd,
		jabatanTtd: nd.jabatanTtd ?? null,
		pangkatTtd: nd.pangkatTtd ?? null,
		nipTtd: nd.nipTtd ?? null,
		pelaksana
	};
};
