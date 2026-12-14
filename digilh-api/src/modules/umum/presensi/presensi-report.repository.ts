import { and, asc, eq, gte, lte, type SQL } from 'drizzle-orm';

import { db } from '@core/lib/db';

import { presensiLog, presensiPegawai } from './presensi.schema';

type FindPresensiReportParams = { pengaturanId: string; pegawaiId?: string } & (
	| { tanggal: string }
	| { tanggalMulai: string; tanggalSelesai: string }
);

export const findPresensiReport = async (params: FindPresensiReportParams) => {
	const { pengaturanId, pegawaiId, ...querys } = params;
	const condition: SQL[] = [eq(presensiPegawai.pengaturanId, pengaturanId)];
	const conditionLog: SQL[] = [eq(presensiLog.pegawaiId, presensiPegawai.pegawaiId)];
	if ('tanggal' in querys) {
		conditionLog.push(eq(presensiLog.tanggal, querys.tanggal));
	} else {
		conditionLog.push(
			gte(presensiLog.tanggal, querys.tanggalMulai),
			lte(presensiLog.tanggal, querys.tanggalSelesai)
		);
	}
	if (pegawaiId) {
		condition.push(eq(presensiPegawai.pegawaiId, pegawaiId));
	}
	const whereClause = condition.length > 1 ? and(...condition) : condition[0];

	const rows = await db
		.select({
			nomorUrut: presensiPegawai.nomorUrut,
			pegawaiId: presensiPegawai.pegawaiId,
			nama: presensiPegawai.nama,
			nip: presensiPegawai.nip,
			jabatan: presensiPegawai.jabatan,
			jenisPegawai: presensiPegawai.jenisPegawai,
			jenisKelamin: presensiPegawai.jenisKelamin,
			kodePangkatGolongan: presensiPegawai.kodePangkatGolongan,
			eselon: presensiPegawai.eselon,
			logTanggal: presensiLog.tanggal,
			logTipe: presensiLog.tipe,
			logWaktu: presensiLog.waktu,
			logStatus: presensiLog.status,
			logFotoUrl: presensiLog.fotoUrl,
			logIsLuarRadius: presensiLog.isLuarRadius
		})
		.from(presensiPegawai)
		.leftJoin(presensiLog, and(...conditionLog))
		.where(whereClause)
		.orderBy(asc(presensiPegawai.nomorUrut));

	return rows;
};
