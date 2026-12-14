import { AppError } from '@/core/utils/error';

import { findManyPangkatGolongan } from '../pangkat-golongan/pangkat-golongan.repository';
import type {
	ReportHariLiburItem,
	ReportPresensiHarian,
	ReportPresensiPegawaiHarian
} from './presensi.model';
import { findManyAbsen } from './presensi-absen.repository';
import { findHariLiburByTanggal } from './presensi-hari-libur.repository';
import { findOnePresensiPengaturan } from './presensi-pengaturan.repository';
import { findPresensiReport } from './presensi-report.repository';
import {
	getDurasiIstirahat,
	hitungJamKerjaHarian,
	mapRowToLogData,
	mapRowToPresensiItem,
	parseTimeToMinutes,
	resolveJamForDate,
	resolveStatus,
	sortPresensiPegawai
} from './presensi-report.service';

export const getPresensiReportHarian = async (
	tanggal: string,
	pengaturanId?: string,
	skpdId?: string
): Promise<ReportPresensiHarian> => {
	const param = pengaturanId ? { id: pengaturanId } : { skpdId };
	const pengaturan = await findOnePresensiPengaturan({ ...param, tanggal: [tanggal] });

	if (!pengaturan) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'PENGATURAN_NOT_FOUND',
			message: 'Pengaturan presensi tidak ditemukan'
		});
	}
	const rows = await findPresensiReport({ pengaturanId: pengaturan.id, tanggal: tanggal });
	const listPangkat = await findManyPangkatGolongan();

	const hariLibur = await findHariLiburByTanggal({ tanggal });

	const absenRes = await findManyAbsen({ options: { filterDate: { tanggal } } });
	const absenMap = new Map(absenRes.map((k) => [k.pegawaiId, k]));

	const reportItemMap = new Map<string, ReportPresensiPegawaiHarian>();

	for (const row of rows) {
		if (!reportItemMap.has(row.pegawaiId)) {
			reportItemMap.set(row.pegawaiId, {
				...mapRowToPresensiItem(row, listPangkat),
				presensiLog: {
					masuk: null,
					pulang: null,
					mulaiIstirahat: null,
					selesaiIstirahat: null,
					status: { statusHari: 'hari_kerja', statusPegawai: 'alpa', keterangan: null },
					jamKerja: 0,
					jamKerjaEfektif: 0
				}
			});
		}

		if (row.logTipe) {
			const pegawai = reportItemMap.get(row.pegawaiId)!;
			const logData = mapRowToLogData(row);
			pegawai.presensiLog = { ...pegawai.presensiLog, ...logData };
		}
	}

	const resolvedPengaturan = resolveJamForDate(pengaturan, tanggal);

	const dayOfWeek = new Date(tanggal).getUTCDay();
	const hariLiburList: ReportHariLiburItem[] = [];

	if (hariLibur) {
		hariLiburList.push({
			tanggal,
			tipe: hariLibur.tipe as 'libur_nasional' | 'cuti_bersama',
			keterangan: hariLibur.nama
		});
	} else if (resolvedPengaturan.isLiburOverride === 1) {
		const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
		hariLiburList.push({ tanggal, tipe: 'libur_jadwal', keterangan: `Hari ${dayNames[dayOfWeek]}` });
	}

	const mainMasuk = parseTimeToMinutes(resolvedPengaturan.jamMasuk);
	const mainPulang = parseTimeToMinutes(resolvedPengaturan.jamPulang);
	const mainFull = (mainPulang - mainMasuk) / 60;
	const mainIstirahat = getDurasiIstirahat(resolvedPengaturan);
	const harianTarget = parseFloat(Math.max(0, mainFull - mainIstirahat).toFixed(2));

	let isHoliday = !!hariLibur;
	if (resolvedPengaturan.isLiburOverride === 1) isHoliday = true;
	if (resolvedPengaturan.isLiburOverride === 0 && !hariLibur) isHoliday = false;

	const isDailyWorkDay = !isHoliday;
	const dailyHariKerjaTarget = isDailyWorkDay ? 1 : 0;
	const dailyJamKerjaTarget = isDailyWorkDay ? harianTarget : 0;

	const activeReportPengaturan = {
		id: resolvedPengaturan.id,
		status: resolvedPengaturan.status,
		latitude: resolvedPengaturan.latitude,
		longitude: resolvedPengaturan.longitude,
		radius: resolvedPengaturan.radius,
		jamMasuk: resolvedPengaturan.jamMasuk,
		jamIstirahatMulai: resolvedPengaturan.jamIstirahatMulai,
		jamIstirahatSelesai: resolvedPengaturan.jamIstirahatSelesai,
		jamPulang: resolvedPengaturan.jamPulang,
		tanggalMulai: resolvedPengaturan.tanggalMulai,
		tanggalBerakhir: resolvedPengaturan.tanggalBerakhir,
		hariLibur: hariLiburList,
		hariKerjaTarget: dailyHariKerjaTarget,
		jamKerjaHarianTarget: harianTarget,
		jamKerjaTarget: dailyJamKerjaTarget,
		items: [],
		// biome-ignore lint/suspicious/noExplicitAny: Data includes relation
		jadwalHarian: (resolvedPengaturan as any).jadwalHarian || []
	};

	for (const pegawai of reportItemMap.values()) {
		pegawai.presensiLog.status = resolveStatus({
			tanggalStr: tanggal,
			hariLibur,
			absen: absenMap.get(pegawai.pegawaiId),
			hasMasukLog: !!pegawai.presensiLog.masuk?.waktu,
			hasPulangLog: !!pegawai.presensiLog.pulang?.waktu,
			isLiburOverride: resolvedPengaturan.isLiburOverride
		});

		const calculatedJam = hitungJamKerjaHarian({
			statusPegawai: pegawai.presensiLog.status.statusPegawai,
			logMasuk: pegawai.presensiLog.masuk,
			logPulang: pegawai.presensiLog.pulang,
			logMulaiIstirahat: pegawai.presensiLog.mulaiIstirahat,
			logSelesaiIstirahat: pegawai.presensiLog.selesaiIstirahat,
			pengaturan: activeReportPengaturan,
			statusHari: pegawai.presensiLog.status.statusHari
		});
		pegawai.presensiLog.jamKerja = calculatedJam.jamKerja;
		pegawai.presensiLog.jamKerjaEfektif = calculatedJam.jamKerjaEfektif;
	}

	return {
		pengaturan: activeReportPengaturan,
		skpd: {
			id: pengaturan.skpd.id,
			skpdId: pengaturan.skpd.skpdId,
			nama: pengaturan.skpd.nama,
			kode: pengaturan.skpd.kode,
			status: pengaturan.skpd.status,
			singkatan: pengaturan.skpd.singkatan
		},
		tanggal,
		presensiPegawai: sortPresensiPegawai(reportItemMap)
	};
};
