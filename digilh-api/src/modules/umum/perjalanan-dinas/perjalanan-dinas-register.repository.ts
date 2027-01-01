import { and, asc, desc, eq, gt, gte, inArray, lte, ne, or, type SQL } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';

import { perjalananDinas, perjalananDinasPelaksana } from './perjalanan-dinas.schema';

export interface FindManyPerjalananDinasRekapOptions {
	skpdId: string;
	tahun: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	pegawaiId?: string;
	status?: number | number[];
}

export const findLatestPerjalananDinasByPenomoran = async (params: {
	penomoranId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, client = db } = params;
	const result = await client
		.select()
		.from(perjalananDinas)
		.where(and(eq(perjalananDinas.penomoranId, penomoranId), ne(perjalananDinas.noUrut, 0)))
		.orderBy(desc(perjalananDinas.noUrut))
		.limit(1);
	return result[0];
};

export const findLatestPerjalananDinasBySpdPenomoran = async (params: {
	penomoranId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { penomoranId, client = db } = params;
	const result = await client
		.select()
		.from(perjalananDinas)
		.where(and(eq(perjalananDinas.spdPenomoranId, penomoranId), ne(perjalananDinas.spdNoUrut, 0)))
		.orderBy(desc(perjalananDinas.spdNoUrut))
		.limit(1);
	return result[0];
};

export const findManyPerjalananDinasRegister = async (params: {
	options: { skpdId: string; tahun: number; nomorUrut?: number };
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { skpdId, tahun, nomorUrut } = options;

	const conditions = [eq(perjalananDinas.skpdId, skpdId), eq(perjalananDinas.tahun, tahun)];

	if (nomorUrut !== undefined) {
		conditions.push(
			or(
				and(eq(perjalananDinas.status, STATUS.REGISTERED), gt(perjalananDinas.noUrut, nomorUrut)),
				and(eq(perjalananDinas.spdStatus, STATUS.REGISTERED), gt(perjalananDinas.spdNoUrut, nomorUrut))
			) as SQL<unknown>
		);
	} else {
		conditions.push(
			or(
				eq(perjalananDinas.status, STATUS.REGISTERED),
				eq(perjalananDinas.spdStatus, STATUS.REGISTERED)
			) as SQL<unknown>
		);
	}

	return client.query.perjalananDinas.findMany({
		where: and(...conditions),
		orderBy: [asc(perjalananDinas.tanggal), asc(perjalananDinas.noUrut)],
		with: {
			pelaksana: { columns: { nama: true, nip: true, keterangan: true } },
			klasifikasi: { columns: { kode: true } },
			penomoran: { columns: { template: true, kode: true, kodeSkpd: true } },
			spdKlasifikasi: { columns: { kode: true } },
			spdPenomoran: { columns: { template: true, kode: true, kodeSkpd: true } }
		}
	});
};

export const findManyPerjalananDinasRekap = async (params: {
	options: FindManyPerjalananDinasRekapOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { skpdId, tahun, tanggalMulai, tanggalAkhir, pegawaiId, status } = options;

	const conditions: SQL[] = [eq(perjalananDinas.skpdId, skpdId), eq(perjalananDinas.tahun, tahun)];

	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(perjalananDinas.status, status));
		} else {
			conditions.push(eq(perjalananDinas.status, status));
		}
	}

	if (tanggalMulai && tanggalAkhir) {
		conditions.push(lte(perjalananDinas.tanggalBerangkat, tanggalAkhir));
		conditions.push(gte(perjalananDinas.tanggalPulang, tanggalMulai));
	}

	if (pegawaiId !== undefined) {
		conditions.push(eq(perjalananDinasPelaksana.pegawaiId, pegawaiId));
	}

	return await client
		.select({
			pegawaiId: perjalananDinasPelaksana.pegawaiId,
			nama: perjalananDinasPelaksana.nama,
			nip: perjalananDinasPelaksana.nip,
			jabatan: perjalananDinasPelaksana.jabatan,
			pangkatGol: perjalananDinasPelaksana.pangkatGol,
			pangkat: pangkatGolongan.pangkat,
			golongan: pangkatGolongan.golongan,
			ruang: pangkatGolongan.ruang,
			jenisPegawai: perjalananDinasPelaksana.jenisPegawai,
			isPengikut: perjalananDinasPelaksana.isPengikut,
			tanggalSt: perjalananDinas.tanggal,
			maksudPd: perjalananDinas.maksudPd,
			tempatTujuan: perjalananDinas.tempatTujuan,
			tanggalBerangkat: perjalananDinas.tanggalBerangkat,
			tanggalPulang: perjalananDinas.tanggalPulang,
			jumlahHari: perjalananDinas.jumlahHari,
			kodeRekening: perjalananDinas.kodeRekening,
			noTemplate: perjalananDinas.noTemplate,
			noUrut: perjalananDinas.noUrut,
			status: perjalananDinas.status,
			withSpd: perjalananDinas.withSpd,
			spdNoTemplate: perjalananDinas.spdNoTemplate,
			spdNoUrut: perjalananDinas.spdNoUrut,
			spdStatus: perjalananDinas.spdStatus,
			perjalananDinasId: perjalananDinas.id
		})
		.from(perjalananDinasPelaksana)
		.innerJoin(perjalananDinas, eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinas.id))
		.leftJoin(pangkatGolongan, eq(perjalananDinasPelaksana.pangkatGol, pangkatGolongan.kode))
		.where(and(...conditions))
		.orderBy(
			asc(perjalananDinasPelaksana.nama),
			asc(perjalananDinasPelaksana.pegawaiId),
			asc(perjalananDinas.tanggalBerangkat),
			asc(perjalananDinas.id)
		);
};
