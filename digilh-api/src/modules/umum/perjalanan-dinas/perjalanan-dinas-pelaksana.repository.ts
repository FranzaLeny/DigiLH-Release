import { and, asc, eq, gte, inArray, lte, ne, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';

import { perjalananDinas, perjalananDinasPelaksana } from './perjalanan-dinas.schema';

export interface PdReportByPelaksanaOptions {
	tanggalMulai: string;
	tanggalAkhir: string;
	status?: number | number[];
	skpdId?: string | string[];
}

interface FindPdReportByPelaksanaParams {
	options: PdReportByPelaksanaOptions;
	client?: typeof db | DbTransaction;
}

export const findPdReportByPelaksana = async (params: FindPdReportByPelaksanaParams) => {
	const { options, client = db } = params;
	const { tanggalMulai, tanggalAkhir, status, skpdId } = options;
	const conditions: SQL[] = [];
	conditions.push(
		sql`${perjalananDinas.tanggalBerangkat} >= ${tanggalMulai}`,
		sql`${perjalananDinas.tanggalBerangkat} <= ${tanggalAkhir}`
	);
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(perjalananDinas.status, status));
		} else {
			conditions.push(eq(perjalananDinas.status, status));
		}
	}
	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(perjalananDinas.skpdId, skpdId));
		} else {
			conditions.push(eq(perjalananDinas.skpdId, skpdId));
		}
	}
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const rows = await client
		.select({
			pegawaiId: perjalananDinasPelaksana.pegawaiId,
			nama: perjalananDinasPelaksana.nama,
			nip: perjalananDinasPelaksana.nip,
			jabatan: perjalananDinasPelaksana.jabatan,
			unitKerja: perjalananDinasPelaksana.unitKerja,
			totalPerjalanan: sql<number>`count(*)::int`,
			totalHari: sql<number>`coalesce(sum(${perjalananDinas.jumlahHari}), 0)::int`
		})
		.from(perjalananDinasPelaksana)
		.innerJoin(perjalananDinas, eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinas.id))
		.where(whereClause)
		.groupBy(
			perjalananDinasPelaksana.pegawaiId,
			perjalananDinasPelaksana.nama,
			perjalananDinasPelaksana.nip,
			perjalananDinasPelaksana.jabatan,
			perjalananDinasPelaksana.unitKerja
		)
		.orderBy(asc(perjalananDinasPelaksana.nama));

	const rekeningRows = await client
		.select({
			pegawaiId: perjalananDinasPelaksana.pegawaiId,
			nama: perjalananDinasPelaksana.nama,
			kodeRekening: perjalananDinas.kodeRekening,
			jumlah: sql<number>`count(*)::int`
		})
		.from(perjalananDinasPelaksana)
		.innerJoin(perjalananDinas, eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinas.id))
		.where(whereClause)
		.groupBy(
			perjalananDinasPelaksana.pegawaiId,
			perjalananDinasPelaksana.nama,
			perjalananDinas.kodeRekening
		)
		.orderBy(asc(perjalananDinasPelaksana.nama));

	const rekeningMap = new Map<string, { kodeRekening: string | null; jumlah: number }[]>();
	for (const row of rekeningRows) {
		const key = `${row.pegawaiId ?? ''}_${row.nama}`;
		if (!rekeningMap.has(key)) rekeningMap.set(key, []);
		rekeningMap.get(key)!.push({ kodeRekening: row.kodeRekening, jumlah: row.jumlah });
	}
	return rows.map((row) => {
		const key = `${row.pegawaiId ?? ''}_${row.nama}`;
		return {
			...row,
			totalPerjalanan: row.totalPerjalanan,
			totalHari: row.totalHari,
			totalPerRekening: rekeningMap.get(key) ?? []
		};
	});
};

interface FindManyPelaksanaParams {
	pegawaiIds?: string | string[];
	tanggalBerangkat?: string;
	tanggalPulang?: string;
	excludeId?: string;
	skpdId?: string;
	client?: typeof db | DbTransaction;
	or?: { status: number; spdStatus: number };
}

export const findManyPelaksana = async (params: FindManyPelaksanaParams) => {
	const { pegawaiIds, tanggalBerangkat, excludeId, tanggalPulang, skpdId, client = db } = params;

	const conditions: SQL[] = [];
	if (tanggalBerangkat && tanggalPulang) {
		conditions.push(lte(perjalananDinas.tanggalBerangkat, tanggalPulang));
		conditions.push(gte(perjalananDinas.tanggalPulang, tanggalBerangkat));
	} else {
		if (tanggalBerangkat) conditions.push(gte(perjalananDinas.tanggalBerangkat, tanggalBerangkat));
		if (tanggalPulang) conditions.push(lte(perjalananDinas.tanggalPulang, tanggalPulang));
	}
	if (pegawaiIds !== undefined) {
		if (Array.isArray(pegawaiIds)) {
			conditions.push(inArray(perjalananDinasPelaksana.pegawaiId, pegawaiIds));
		} else {
			conditions.push(eq(perjalananDinasPelaksana.pegawaiId, pegawaiIds));
		}
	}
	if (excludeId) conditions.push(ne(perjalananDinas.id, excludeId));
	if (skpdId) conditions.push(eq(perjalananDinas.skpdId, skpdId));

	if (params.or) {
		conditions.push(
			or(
				eq(perjalananDinas.status, params.or.status),
				eq(perjalananDinas.spdStatus, params.or.spdStatus)
			) as SQL<unknown>
		);
	}

	return await client
		.select({
			pegawaiId: perjalananDinasPelaksana.pegawaiId,
			nama: perjalananDinasPelaksana.nama,
			maksudPd: perjalananDinas.maksudPd,
			tanggalBerangkat: perjalananDinas.tanggalBerangkat,
			tanggalPulang: perjalananDinas.tanggalPulang,
			status: perjalananDinas.status,
			spdStatus: perjalananDinas.spdStatus,
			jumlahHari: perjalananDinas.jumlahHari,
			tempatTujuan: perjalananDinas.tempatTujuan
		})
		.from(perjalananDinasPelaksana)
		.innerJoin(perjalananDinas, eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinas.id))
		.leftJoin(pangkatGolongan, eq(perjalananDinasPelaksana.pangkatGol, pangkatGolongan.kode))
		.where(and(...conditions));
};

export const findPelaksanaByPerjalananDinasId = async (params: {
	perjalananDinasId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { perjalananDinasId, client = db } = params;
	return await client
		.select()
		.from(perjalananDinasPelaksana)
		.where(eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinasId));
};
