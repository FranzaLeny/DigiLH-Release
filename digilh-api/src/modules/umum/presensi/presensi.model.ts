import type {
	presensiJadwalHarian,
	presensiLog,
	presensiPegawai,
	presensiPengaturan
} from './presensi.schema';

export type PresensiPengaturanRow = typeof presensiPengaturan.$inferSelect;
export type PresensiPengaturanColumnKey = keyof PresensiPengaturanRow;
export type PresensiPengaturanInsert = typeof presensiPengaturan.$inferInsert;

export type PresensiJadwalHarianRow = typeof presensiJadwalHarian.$inferSelect;
export type PresensiJadwalHarianInsert = typeof presensiJadwalHarian.$inferInsert;

export type PresensiLogRow = typeof presensiLog.$inferSelect;
export type PresensiLogColumnKey = keyof PresensiLogRow;
export type PresensiLogInsert = typeof presensiLog.$inferInsert;

export type PresensiPegawaiRow = typeof presensiPegawai.$inferSelect;
export type PresensiPegawaiColumnKey = keyof PresensiPegawaiRow;
export type PresensiPegawaiInsert = typeof presensiPegawai.$inferInsert;

import type { presensiAbsen, presensiHariLibur } from './presensi.schema';

export type PresensiHariLiburRow = typeof presensiHariLibur.$inferSelect;
export type PresensiHariLiburInsert = typeof presensiHariLibur.$inferInsert;

export interface CreateHariLiburInput {
	tanggal: string[];
	nama: string;
	tipe: 'libur_nasional' | 'cuti_bersama';
	keterangan?: string | null;
	dokumenUrl?: string | null;
}

export type PresensiAbsenRow = typeof presensiAbsen.$inferSelect;
export type PresensiAbsenInsert = typeof presensiAbsen.$inferInsert;

export interface CreateAbsenInput {
	pegawaiId: string;
	tanggal: string[];
	tipe: 'cuti' | 'sakit' | 'tugas';
	keterangan?: string | null;
	dokumenUrl?: string | null;
	status?: number;
}

export interface CreatePresensiLogInput {
	logs: {
		id: string;
		tanggal: string;
		pegawaiId: string;
		tipe: string;
		latitude: string;
		longitude: string;
		fotoUrl?: string | null;
		deviceId: string;
		pengaturanId: string;
		waktu: Date;
	}[];
	signature: string;
	apiKeyId: string;
}

export interface JadwalHarianInput {
	hari: number;
	jamMasuk: string;
	jamPulang: string;
	jamIstirahatMulai?: string | null;
	jamIstirahatSelesai?: string | null;
	isLibur?: number;
}

export interface CreatePresensiPengaturanInput {
	skpdId: string;
	latitude: string;
	longitude: string;
	radius: number;
	jamMasuk: string;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	jamPulang: string;
	tanggalMulai: string;
	tanggalBerakhir?: string;
	status?: number;
	jadwalHarian?: JadwalHarianInput[];
}

export interface UpsertPresensiPegawaiInput {
	presensiPegawai: { pegawaiId: string; nomorUrut: number; isNew: boolean }[];
}

export interface PresensiReportRaw {
	nomorUrut: number;
	pegawaiId: string;
	nama: string;
	nip: string | null;
	jabatan: string | null;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	jenisKelamin: 'L' | 'P';
	kodePangkatGolongan: string | null;
	eselon: number | null;
	logTanggal: string | null;
	logTipe: string | null;
	logWaktu: Date | null;
	logStatus: number | null;
	logFotoUrl: string | null;
	logIsLuarRadius: number | null;
}

export interface ReportPresensiSkpd {
	id: string;
	skpdId: string | null;
	nama: string;
	kode: string;
	status: number;
	singkatan: string | null;
}

export interface ReportHariLiburItem {
	tanggal: string;
	tipe: 'libur_nasional' | 'cuti_bersama' | 'libur_jadwal';
	keterangan: string;
}

export interface JadwalHarianItem {
	hari: number;
	jamMasuk: string;
	jamPulang: string;
	jamIstirahatMulai: string | null;
	jamIstirahatSelesai: string | null;
	isLibur: number;
}

export interface ReportPresensiPengaturanItem {
	id: string;
	jamMasuk: string;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	jamPulang: string;
	tanggalMulai: string;
	tanggalBerakhir: string | null;
	hariKerjaTarget: number;
	jamKerjaHarianTarget: number;
	jamKerjaTarget: number;
}

export interface ReportPresensiPengaturan {
	id: string;
	status: number;
	latitude: string;
	longitude: string;
	radius: number;
	jamMasuk: string;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	jamPulang: string;
	tanggalMulai: string;
	tanggalBerakhir: string | null;
	hariLibur: ReportHariLiburItem[];
	hariKerjaTarget: number;
	jamKerjaHarianTarget: number;
	jamKerjaTarget: number;
	items: ReportPresensiPengaturanItem[];
	jadwalHarian: JadwalHarianItem[];
}

export interface ReportLogData {
	waktu: Date | null;
	status: number | null;
	fotoUrl: string | null;
	isLuarRadius: number | null;
}

export type PresensiStatusHariType = 'hari_kerja' | 'hari_libur';

export type PresensiStatusPegawaiType =
	| 'hadir'
	| 'cuti'
	| 'sakit'
	| 'tugas'
	| 'alpa'
	| 'belum_presensi'
	| 'libur';

export interface ReportPresensiStatus {
	statusHari: PresensiStatusHariType;
	statusPegawai: PresensiStatusPegawaiType;
	keterangan: string | null;
}

export interface ReportPresensiLog {
	masuk: ReportLogData | null;
	pulang: ReportLogData | null;
	mulaiIstirahat: ReportLogData | null;
	selesaiIstirahat: ReportLogData | null;
	status: ReportPresensiStatus;
	jamKerja: number;
	jamKerjaEfektif: number;
}

export interface ReportPresensiItemBase {
	nomorUrut: number;
	pegawaiId: string;
	nama: string;
	nip: string;
	jabatan: string;
	jenisPegawai: string;
	jenisKelamin: string;
	pangkat: string;
	golongan: string;
	eselon: string;
}

export interface ReportPresensiPegawaiHarian extends ReportPresensiItemBase {
	presensiLog: ReportPresensiLog;
}

export interface ReportPresensiPegawaiBulanan extends ReportPresensiItemBase {
	presensiLogs: Record<string, ReportPresensiLog>;
	jumlahPresensi: {
		totalHari: number;
		jamKerja: number;
		jamKerjaEfektif: number;
		hariHadir: number;
		hariCuti: number;
		hariSakit: number;
		hariTugas: number;
		hariAlpa: number;
	};
}

export interface ReportPresensiHarian {
	pengaturan: ReportPresensiPengaturan;
	skpd: ReportPresensiSkpd;
	tanggal: string;
	presensiPegawai: ReportPresensiPegawaiHarian[];
}

export interface ReportPresensiBulanan {
	pengaturan: ReportPresensiPengaturan;
	skpd: ReportPresensiSkpd;
	bulan: number;
	tahun: number;
	presensiPegawai: ReportPresensiPegawaiBulanan[];
}
