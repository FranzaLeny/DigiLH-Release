import { AppError } from '@/core/utils/error';

import { findManyPangkatGolongan } from '../pangkat-golongan/pangkat-golongan.repository';
import type {
	ReportHariLiburItem,
	ReportPresensiBulanan,
	ReportPresensiLog,
	ReportPresensiPegawaiBulanan,
	ReportPresensiPengaturanItem
} from './presensi.model';
import { findManyAbsen } from './presensi-absen.repository';
import { findManyHariLibur } from './presensi-hari-libur.repository';
import {
	findOnePresensiPengaturan,
	findPresensiPengaturanList
} from './presensi-pengaturan.repository';
import { findPresensiReport } from './presensi-report.repository';
import {
	getDurasiIstirahat,
	getPengaturanForDate,
	hitungJamKerjaHarian,
	mapPengaturanToReport,
	mapRowToLogData,
	mapRowToPresensiItem,
	parseTimeToMinutes,
	resolveJamForDate,
	resolveStatus,
	sortPresensiPegawai
} from './presensi-report.service';

interface PresensiReportBulananParams {
	bulan: number;
	tahun: number;
	pengaturanId?: string;
	skpdId?: string;
	pegawaiId?: string;
}

export const getPresensiReportBulanan = async ({
	bulan,
	tahun,
	pengaturanId,
	skpdId,
	pegawaiId
}: PresensiReportBulananParams): Promise<ReportPresensiBulanan> => {
	const tanggalMulai = new Date(Date.UTC(tahun, bulan - 1, 1)).toISOString().split('T')[0];
	const tanggalSelesai = new Date(Date.UTC(tahun, bulan, 0)).toISOString().split('T')[0];
	const param = pengaturanId ? { id: pengaturanId } : { skpdId };
	const pengaturan = await findOnePresensiPengaturan({
		...param,
		tanggal: [tanggalMulai, tanggalSelesai]
	});

	if (!pengaturan) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'PENGATURAN_NOT_FOUND',
			message: 'Pengaturan presensi tidak ditemukan'
		});
	}

	const allPengaturans = await findPresensiPengaturanList({
		skpdId: pengaturan.skpdId,
		withSkpd: false,
		tanggal: [tanggalMulai, tanggalSelesai]
	});

	const hariLiburRes = await findManyHariLibur({ options: { tanggalMulai, tanggalSelesai } });
	const hariLiburMap = new Map(hariLiburRes.map((h) => [h.tanggal, h]));

	const datesInMonth: string[] = [];
	const numDays = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
	for (let i = 1; i <= numDays; i++) {
		datesInMonth.push(new Date(Date.UTC(tahun, bulan - 1, i)).toISOString().split('T')[0]);
	}

	const hariLiburList: ReportHariLiburItem[] = [];
	for (const d of datesInMonth) {
		const dayOfWeek = new Date(d).getUTCDay();
		const nationalHoliday = hariLiburMap.get(d);

		if (nationalHoliday) {
			hariLiburList.push({
				tanggal: d,
				tipe: nationalHoliday.tipe as 'libur_nasional' | 'cuti_bersama',
				keterangan: nationalHoliday.nama
			});
		} else {
			const activeP = getPengaturanForDate(d, allPengaturans) || pengaturan;
			const resolvedP = resolveJamForDate(activeP, d);
			if (resolvedP.isLiburOverride === 1) {
				const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
				hariLiburList.push({
					tanggal: d,
					tipe: 'libur_jadwal',
					keterangan: `Hari ${dayNames[dayOfWeek]}`
				});
			}
		}
	}

	const configStats = new Map<
		string,
		{ row: (typeof allPengaturans)[0]; days: number; dates: string[]; totalJamKerjaTarget: number }
	>();

	let totalHariKerjaTarget = 0;
	let totalJamKerjaTarget = 0;

	for (const d of datesInMonth) {
		const isLiburNasional = hariLiburMap.has(d);

		const activeP = getPengaturanForDate(d, allPengaturans) || pengaturan;
		const resolvedP = resolveJamForDate(activeP, d);

		let isHoliday = isLiburNasional;
		if (resolvedP.isLiburOverride === 1) isHoliday = true;
		if (resolvedP.isLiburOverride === 0 && !isLiburNasional) isHoliday = false;

		if (!isHoliday) {
			totalHariKerjaTarget++;

			const pMasuk = parseTimeToMinutes(resolvedP.jamMasuk);
			const pPulang = parseTimeToMinutes(resolvedP.jamPulang);
			const pFull = (pPulang - pMasuk) / 60;
			const pIstirahat = getDurasiIstirahat(resolvedP);
			const jamKerjaHarianTarget = parseFloat(Math.max(0, pFull - pIstirahat).toFixed(2));

			const existing = configStats.get(activeP.id);
			if (existing) {
				existing.days += 1;
				existing.dates.push(d);
				existing.totalJamKerjaTarget += jamKerjaHarianTarget;
			} else {
				configStats.set(activeP.id, {
					row: activeP,
					days: 1,
					dates: [d],
					totalJamKerjaTarget: jamKerjaHarianTarget
				});
			}
		}
	}

	const pengaturanItems: ReportPresensiPengaturanItem[] = [];
	for (const stat of configStats.values()) {
		const p = stat.row;
		const jamKerjaTarget = parseFloat(stat.totalJamKerjaTarget.toFixed(2));
		const jamKerjaHarianAvg = stat.days > 0 ? parseFloat((jamKerjaTarget / stat.days).toFixed(2)) : 0;

		pengaturanItems.push({
			id: p.id,
			jamMasuk: p.jamMasuk,
			jamIstirahatMulai: p.jamIstirahatMulai,
			jamIstirahatSelesai: p.jamIstirahatSelesai,
			jamPulang: p.jamPulang,
			tanggalMulai: p.tanggalMulai,
			tanggalBerakhir: p.tanggalBerakhir,
			hariKerjaTarget: stat.days,
			jamKerjaHarianTarget: jamKerjaHarianAvg,
			jamKerjaTarget
		});

		totalJamKerjaTarget += jamKerjaTarget;
	}

	const mainMasuk = parseTimeToMinutes(pengaturan.jamMasuk);
	const mainPulang = parseTimeToMinutes(pengaturan.jamPulang);
	const mainFull = (mainPulang - mainMasuk) / 60;
	const mainIstirahat = getDurasiIstirahat(pengaturan);
	const mainHarianTarget = parseFloat(Math.max(0, mainFull - mainIstirahat).toFixed(2));

	const mappedDefault = mapPengaturanToReport(pengaturan);
	const defaultResponsePengaturan = {
		...mappedDefault.pengaturan,
		hariLibur: hariLiburList,
		hariKerjaTarget: totalHariKerjaTarget,
		jamKerjaHarianTarget: mainHarianTarget,
		jamKerjaTarget: parseFloat(totalJamKerjaTarget.toFixed(2)),
		items: pengaturanItems
	};

	const rows = await findPresensiReport({
		pengaturanId: pengaturan.id,
		tanggalMulai,
		tanggalSelesai,
		pegawaiId: pegawaiId
	});
	if (!rows.length) {
		return {
			pengaturan: defaultResponsePengaturan,
			skpd: mappedDefault.skpd,
			bulan,
			tahun,
			presensiPegawai: []
		};
	}
	const listPangkat = await findManyPangkatGolongan();

	const absenRes = await findManyAbsen({
		options: { filterDate: { tanggalMulai, tanggalSelesai } }
	});
	const absenMap = new Map(absenRes.map((k) => [`${k.pegawaiId}_${k.tanggal}`, k]));

	const reportItemMap = new Map<string, ReportPresensiPegawaiBulanan>();

	for (const row of rows) {
		if (!reportItemMap.has(row.pegawaiId)) {
			const baseObj: Record<string, ReportPresensiLog> = {};
			for (const d of datesInMonth) {
				baseObj[d] = {
					masuk: null,
					pulang: null,
					mulaiIstirahat: null,
					selesaiIstirahat: null,
					status: resolveStatus({
						tanggalStr: d,
						hariLibur: hariLiburMap.get(d),
						absen: absenMap.get(`${row.pegawaiId}_${d}`),
						hasMasukLog: false,
						hasPulangLog: false,
						isLiburOverride: resolveJamForDate(getPengaturanForDate(d, allPengaturans) || pengaturan, d)
							.isLiburOverride
					}),
					jamKerja: 0,
					jamKerjaEfektif: 0
				};
			}

			reportItemMap.set(row.pegawaiId, {
				...mapRowToPresensiItem(row, listPangkat),
				presensiLogs: baseObj,
				jumlahPresensi: {
					totalHari: 0,
					jamKerja: 0,
					jamKerjaEfektif: 0,
					hariHadir: 0,
					hariCuti: 0,
					hariSakit: 0,
					hariTugas: 0,
					hariAlpa: 0
				}
			});
		}

		if (row.logTipe && row.logTanggal) {
			const pegawai = reportItemMap.get(row.pegawaiId)!;
			const presensiItem = mapRowToLogData(row);
			if (pegawai.presensiLogs[row.logTanggal]) {
				pegawai.presensiLogs[row.logTanggal] = {
					...pegawai.presensiLogs[row.logTanggal],
					...presensiItem
				};
				const activePengaturanForDate =
					getPengaturanForDate(row.logTanggal, allPengaturans) || pengaturan;
				const resolvedForDate = resolveJamForDate(activePengaturanForDate, row.logTanggal);
				pegawai.presensiLogs[row.logTanggal].status = resolveStatus({
					tanggalStr: row.logTanggal,
					hariLibur: hariLiburMap.get(row.logTanggal),
					absen: absenMap.get(`${row.pegawaiId}_${row.logTanggal}`),
					hasMasukLog: !!pegawai.presensiLogs[row.logTanggal].masuk?.waktu,
					hasPulangLog: !!pegawai.presensiLogs[row.logTanggal].pulang?.waktu,
					isLiburOverride: resolvedForDate.isLiburOverride
				});
			}
		}
	}

	let totalHariKerja = 0;
	for (const d of datesInMonth) {
		const isLiburNasional = hariLiburMap.has(d);

		const activeP = getPengaturanForDate(d, allPengaturans) || pengaturan;
		const resolvedP = resolveJamForDate(activeP, d);

		let isHoliday = isLiburNasional;
		if (resolvedP.isLiburOverride === 1) isHoliday = true;
		if (resolvedP.isLiburOverride === 0 && !isLiburNasional) isHoliday = false;

		if (!isHoliday) {
			totalHariKerja++;
		}
	}

	for (const pegawai of reportItemMap.values()) {
		let hariCuti = 0,
			hariSakit = 0,
			hariTugas = 0,
			hariAlpa = 0;
		let hariHadir = 0,
			totalJamKerja = 0,
			totalJamKerjaEfektif = 0;

		for (const d of datesInMonth) {
			const log = pegawai.presensiLogs[d];
			if (!log) continue;

			const status = log.status.statusPegawai;

			if (status === 'cuti') hariCuti++;
			else if (status === 'sakit') hariSakit++;
			else if (status === 'tugas') hariTugas++;
			else if (status === 'alpa' && log.status.statusHari === 'hari_kerja') hariAlpa++;

			const activePengaturanRow = getPengaturanForDate(d, allPengaturans) || pengaturan;
			const resolvedPengaturanForDate = resolveJamForDate(activePengaturanRow, d);
			const activeReportPengaturan = {
				id: resolvedPengaturanForDate.id,
				status: resolvedPengaturanForDate.status,
				latitude: resolvedPengaturanForDate.latitude,
				longitude: resolvedPengaturanForDate.longitude,
				radius: resolvedPengaturanForDate.radius,
				jamMasuk: resolvedPengaturanForDate.jamMasuk,
				jamIstirahatMulai: resolvedPengaturanForDate.jamIstirahatMulai,
				jamIstirahatSelesai: resolvedPengaturanForDate.jamIstirahatSelesai,
				jamPulang: resolvedPengaturanForDate.jamPulang,
				tanggalMulai: resolvedPengaturanForDate.tanggalMulai,
				tanggalBerakhir: resolvedPengaturanForDate.tanggalBerakhir,
				hariLibur: []
			};

			const jam = hitungJamKerjaHarian({
				statusPegawai: status,
				logMasuk: log.masuk,
				logPulang: log.pulang,
				logMulaiIstirahat: log.mulaiIstirahat,
				logSelesaiIstirahat: log.selesaiIstirahat,
				pengaturan: activeReportPengaturan,
				statusHari: log.status.statusHari
			});
			log.jamKerja = jam.jamKerja;
			log.jamKerjaEfektif = jam.jamKerjaEfektif;

			totalJamKerja += jam.jamKerja;
			totalJamKerjaEfektif += jam.jamKerjaEfektif;

			if (log.masuk?.waktu && log.pulang?.waktu) {
				hariHadir++;
			}
		}

		pegawai.jumlahPresensi = {
			totalHari: totalHariKerja,
			jamKerja: parseFloat(totalJamKerja.toFixed(2)),
			jamKerjaEfektif: parseFloat(totalJamKerjaEfektif.toFixed(2)),
			hariHadir,
			hariCuti,
			hariSakit,
			hariTugas,
			hariAlpa
		};
	}

	return {
		pengaturan: defaultResponsePengaturan,
		skpd: mappedDefault.skpd,
		bulan,
		tahun,
		presensiPegawai: sortPresensiPegawai(reportItemMap)
	};
};
