import { eselonToString } from '@/core/utils/pegawai';

import type { findManyPangkatGolongan } from '../pangkat-golongan/pangkat-golongan.repository';
import type {
	PresensiReportRaw,
	PresensiStatusPegawaiType,
	ReportLogData,
	ReportPresensiItemBase,
	ReportPresensiLog,
	ReportPresensiPengaturan,
	ReportPresensiSkpd,
	ReportPresensiStatus
} from './presensi.model';
import type { findManyAbsen } from './presensi-absen.repository';
import type { findManyHariLibur } from './presensi-hari-libur.repository';
import type { findOnePresensiPengaturan } from './presensi-pengaturan.repository';

export const mapRowToLogData = (row: PresensiReportRaw): Partial<ReportPresensiLog> => {
	const logData: ReportLogData = {
		waktu: row.logWaktu,
		status: row.logStatus,
		fotoUrl: row.logFotoUrl,
		isLuarRadius: row.logIsLuarRadius
	};

	if (row.logTipe === 'pulang') return { pulang: logData };
	else if (row.logTipe === 'mulai-istirahat') return { mulaiIstirahat: logData };
	else if (row.logTipe === 'selesai-istirahat') return { selesaiIstirahat: logData };
	else return { masuk: logData };
};

const getTodayStr = () => {
	const now = new Date();
	now.setHours(now.getHours() + 8);
	return now.toISOString().split('T')[0];
};

interface ResolveStatusParams {
	tanggalStr: string;
	hariLibur?: Awaited<ReturnType<typeof findManyHariLibur>>[0];
	absen?: Awaited<ReturnType<typeof findManyAbsen>>[0];
	hasMasukLog?: boolean;
	hasPulangLog?: boolean;
	isLiburOverride?: number;
}

export const resolveStatus = (params: ResolveStatusParams): ReportPresensiStatus => {
	const { tanggalStr, hariLibur, absen, hasMasukLog, hasPulangLog, isLiburOverride } = params;
	const dayOfWeek = new Date(tanggalStr).getUTCDay();
	const isLiburNasional = !!hariLibur;

	let isHoliday = isLiburNasional;
	if (isLiburOverride === 1) isHoliday = true;
	if (isLiburOverride === 0 && !isLiburNasional) isHoliday = false;

	const statusHari = isHoliday ? 'hari_libur' : 'hari_kerja';

	let statusPegawai: PresensiStatusPegawaiType = 'alpa';
	let keterangan: string | null = null;

	const todayStr = getTodayStr();

	if (absen) {
		statusPegawai = absen.tipe as PresensiStatusPegawaiType;
		keterangan = absen.keterangan || null;
	} else if (hasMasukLog && hasPulangLog) {
		statusPegawai = 'hadir';
	} else if (tanggalStr > todayStr) {
		statusPegawai = 'belum_presensi';
	}

	if (!absen && statusHari === 'hari_libur') {
		if (isLiburNasional) {
			keterangan = hariLibur.nama;
		} else if (dayOfWeek === 0) {
			keterangan = 'Hari Minggu';
		} else if (dayOfWeek === 6) {
			keterangan = 'Hari Sabtu';
		}
	}

	if (statusHari === 'hari_libur') {
		if (statusPegawai !== 'tugas' && statusPegawai !== 'hadir') {
			statusPegawai = 'libur';
		}
	}

	return { statusHari, statusPegawai, keterangan };
};

type MapPengaturanToReportInput = NonNullable<
	Awaited<ReturnType<typeof findOnePresensiPengaturan>>
>;

interface MapPengaturanToReportOutput {
	pengaturan: ReportPresensiPengaturan;
	skpd: ReportPresensiSkpd;
}

export const mapPengaturanToReport = (
	pengaturan: MapPengaturanToReportInput
): MapPengaturanToReportOutput => {
	return {
		pengaturan: {
			id: pengaturan.id,
			status: pengaturan.status,
			latitude: pengaturan.latitude,
			longitude: pengaturan.longitude,
			radius: pengaturan.radius,
			jamMasuk: pengaturan.jamMasuk,
			jamIstirahatMulai: pengaturan.jamIstirahatMulai,
			jamIstirahatSelesai: pengaturan.jamIstirahatSelesai,
			jamPulang: pengaturan.jamPulang,
			tanggalMulai: pengaturan.tanggalMulai,
			tanggalBerakhir: pengaturan.tanggalBerakhir,
			hariLibur: [],
			hariKerjaTarget: 0,
			jamKerjaHarianTarget: 0,
			jamKerjaTarget: 0,
			items: [],
			jadwalHarian: pengaturan.jadwalHarian
		},
		skpd: {
			id: pengaturan.skpd.id,
			skpdId: pengaturan.skpd.skpdId,
			nama: pengaturan.skpd.nama,
			kode: pengaturan.skpd.kode,
			status: pengaturan.skpd.status,
			singkatan: pengaturan.skpd.singkatan
		}
	};
};

interface GetPengaturanForDateInput {
	tanggalMulai: string;
	tanggalBerakhir: string | null;
}

export const getPengaturanForDate = <T extends GetPengaturanForDateInput>(
	dateStr: string,
	allPengaturans: T[]
): T | undefined => {
	return allPengaturans.find((p) => {
		const isAfterStart = dateStr >= p.tanggalMulai;
		const isBeforeEnd = !p.tanggalBerakhir || dateStr <= p.tanggalBerakhir;
		return isAfterStart && isBeforeEnd;
	});
};

export const resolveJamForDate = <T extends MapPengaturanToReportInput>(
	pengaturan: T,
	dateStr: string
): T & { isLiburOverride?: number } => {
	const dayOfWeek = new Date(dateStr).getUTCDay();
	const override = pengaturan?.jadwalHarian?.find((j) => j.hari === dayOfWeek);
	if (override) {
		return {
			...pengaturan,
			jamMasuk: override.jamMasuk,
			jamPulang: override.jamPulang,
			jamIstirahatMulai: override.jamIstirahatMulai || '00:00:00',
			jamIstirahatSelesai: override.jamIstirahatSelesai || '00:00:00',
			isLiburOverride: override.isLibur
		};
	}
	return { ...pengaturan, isLiburOverride: undefined };
};

export const parseTimeToMinutes = (timeStr: string): number => {
	const parts = timeStr.split(':');
	return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
};

interface GetDurasiIstirahatInput {
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
}

export const getDurasiIstirahat = (pengaturan: GetDurasiIstirahatInput): number => {
	if (!pengaturan.jamIstirahatMulai || !pengaturan.jamIstirahatSelesai) return 0;
	if (pengaturan.jamIstirahatMulai === '00:00:00' && pengaturan.jamIstirahatSelesai === '00:00:00')
		return 0;

	const mulai = parseTimeToMinutes(pengaturan.jamIstirahatMulai);
	const selesai = parseTimeToMinutes(pengaturan.jamIstirahatSelesai);
	return Math.max(0, (selesai - mulai) / 60);
};

interface HitungJamKerjaResult {
	jamKerja: number;
	jamKerjaEfektif: number;
}

interface HitungJamKerjaInput {
	statusPegawai: PresensiStatusPegawaiType;
	logMasuk: ReportLogData | null;
	logPulang: ReportLogData | null;
	logMulaiIstirahat?: ReportLogData | null;
	logSelesaiIstirahat?: ReportLogData | null;
	pengaturan: {
		jamMasuk: string;
		jamPulang: string;
		jamIstirahatMulai: string;
		jamIstirahatSelesai: string;
	};
	statusHari: 'hari_kerja' | 'hari_libur';
}

export const hitungJamKerjaHarian = (params: HitungJamKerjaInput): HitungJamKerjaResult => {
	const {
		statusPegawai,
		logMasuk,
		logPulang,
		logMulaiIstirahat,
		logSelesaiIstirahat,
		pengaturan,
		statusHari
	} = params;
	const isTugas = statusPegawai === 'tugas';
	const isHariKerja = statusHari === 'hari_kerja';
	const isCutiOrSakitOnHariKerja =
		isHariKerja && (statusPegawai === 'cuti' || statusPegawai === 'sakit');
	const masukEfektif = parseTimeToMinutes(pengaturan.jamMasuk);
	const pulangEfektif = parseTimeToMinutes(pengaturan.jamPulang);
	const durasiFullEfektif = (pulangEfektif - masukEfektif) / 60;
	const durasiIstirahatEfektif = getDurasiIstirahat(pengaturan);
	const durasiEfektif = Math.max(0, durasiFullEfektif - durasiIstirahatEfektif);
	const jamKerjaEfektif = isHariKerja ? parseFloat(durasiEfektif.toFixed(2)) : 0;
	if (isTugas || isCutiOrSakitOnHariKerja) {
		return { jamKerja: parseFloat(durasiEfektif.toFixed(2)), jamKerjaEfektif: jamKerjaEfektif };
	}

	if (logMasuk?.waktu && logPulang?.waktu) {
		const waktuMasuk = new Date(logMasuk.waktu);
		const waktuPulang = new Date(logPulang.waktu);
		const selisihMs = waktuPulang.getTime() - waktuMasuk.getTime();
		const jumlahJamKerjaFull = selisihMs / (1000 * 60 * 60);

		let durasiIstirahat = 0;
		let hasValidActualRest = false;

		if (logMulaiIstirahat?.waktu && logSelesaiIstirahat?.waktu) {
			const waktuMulai = new Date(logMulaiIstirahat.waktu);
			const waktuSelesai = new Date(logSelesaiIstirahat.waktu);
			const diffMs = waktuSelesai.getTime() - waktuMulai.getTime();
			const actualDur = diffMs / (1000 * 60 * 60);
			if (actualDur > 0) {
				durasiIstirahat = actualDur;
				hasValidActualRest = true;
			}
		}

		if (!hasValidActualRest) {
			const jamIstirahatMulai = parseTimeToMinutes(pengaturan.jamIstirahatMulai);
			const jamIstirahatSelesai = parseTimeToMinutes(pengaturan.jamIstirahatSelesai);
			const masukMinutes = waktuMasuk.getUTCHours() * 60 + waktuMasuk.getUTCMinutes();
			const pulangMinutes = waktuPulang.getUTCHours() * 60 + waktuPulang.getUTCMinutes();

			if (masukMinutes < jamIstirahatMulai && pulangMinutes > jamIstirahatSelesai) {
				durasiIstirahat = durasiIstirahatEfektif;
			}
		}

		const jumlahJamKerja = jumlahJamKerjaFull - durasiIstirahat;
		const finalJamKerja = Math.max(0, parseFloat(jumlahJamKerja.toFixed(2)));
		return { jamKerja: finalJamKerja, jamKerjaEfektif: jamKerjaEfektif };
	}

	return { jamKerja: 0, jamKerjaEfektif: isHariKerja ? jamKerjaEfektif : 0 };
};

const getPangkatGolongan = (
	item?: {
		pangkat?: string | null;
		golongan?: string | null;
		ruang?: string | null;
		keterangan?: string | null;
	} | null
) => {
	const pangkat = item?.pangkat || '';
	let golongan = item?.golongan || '';

	if (item?.golongan && item?.ruang) golongan = `${item.golongan}/${item.ruang}`;
	return { pangkat, golongan };
};

export const mapRowToPresensiItem = (
	row: PresensiReportRaw,
	listPangkat: Awaited<ReturnType<typeof findManyPangkatGolongan>>
): ReportPresensiItemBase => {
	const eselon = eselonToString(row.eselon);
	const findPangkat = listPangkat.find((p) => p.kode === row.kodePangkatGolongan);
	const pangkatGolongan = getPangkatGolongan(findPangkat);
	return {
		eselon: eselon,
		pangkat: pangkatGolongan.pangkat,
		jenisPegawai: row.jenisPegawai,
		jenisKelamin: row.jenisKelamin,
		golongan: pangkatGolongan.golongan,
		jabatan: row.jabatan || '',
		nip: row.nip || '',
		nama: row.nama,
		nomorUrut: row.nomorUrut,
		pegawaiId: row.pegawaiId
	};
};

export const sortPresensiPegawai = <T extends ReportPresensiItemBase>(
	mapData: Map<string, T>
): T[] => {
	return Array.from(mapData.values()).sort((a, b) => a.nomorUrut - b.nomorUrut);
};
