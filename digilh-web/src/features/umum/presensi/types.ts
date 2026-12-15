import type { PangkatGolonganListItem } from '../pangkat-golongan/types';

export type TipePresensi = 'masuk' | 'pulang' | 'mulai-istirahat' | 'selesai-istirahat';
export type StatusPresensiLog = number;

export type PresensiPegawaiInfo = { nama: string; nip: string; skpdId: string; namaSkpd: string };

export type PresensiSkpdInfo = {
	id: string;
	kode: string;
	skpdId: string | null;
	nama: string;
	singkatan: string | null;
	isSkpd: number;
	status: number;
	isDefault: number;
};

export type PresensiLog = {
	id: string;
	pegawaiId: string;
	pengaturanId: string;
	tanggal: string;
	tipe: TipePresensi;
	waktu: string;
	latitude: string | null;
	longitude: string | null;
	fotoUrl: string | null;
	verifikatorId: string | null;
	waktuVerifikasi: string | null;
	alasanPenolakan: string | null;
	keterangan: string | null;
	deviceId: string | null;
	syncAt: string | null;
	createdAt: string;
	updatedAt: string;
	status: StatusPresensiLog;
	isLuarRadius: number;
	namaVerifikator: string | null;
	pegawai?: PresensiPegawaiInfo;
	pengaturan: {
		latitude: string;
		longitude: string;
		radius: number;
		jamIstirahatMulai: string;
		jamIstirahatSelesai: string;
		jamMasuk: string;
		jamPulang: string;
	};
};

export type JadwalHarian = {
	hari: number;
	jamMasuk: string;
	jamPulang: string;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	isLibur: boolean | number;
};

export type PresensiPengaturan = {
	id: string;
	skpdId: string;
	latitude: string;
	longitude: string;
	radius: number;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	jamMasuk: string;
	jamPulang: string;
	status: number;
	tanggalMulai: string;
	tanggalBerakhir: string | null;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
	skpd: PresensiSkpdInfo;
	jadwalHarian: JadwalHarian[];
};

export type PresensiPegawaiItem = {
	id: string;
	pengaturanId: string;
	pegawaiId: string;
	nomorUrut: number;
	jenisPegawai: string;
	nama: string;
	nip: string;
	jabatan: string | null;
	kodePangkatGolongan: string | null;
	eselon: number | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	pangkatGolongan: PangkatGolonganListItem | null;
};

export type PresensiPengaturanWithPegawai = PresensiPengaturan & {
	presensiPegawai: PresensiPegawaiItem[];
};

export type VerificationInput = { status: number; alasanPenolakan?: string | null };

export type PresensiPengaturanInput = {
	latitude: string;
	longitude: string;
	radius: number;
	tanggalMulai: string;
	jamIstirahatMulai: string;
	jamIstirahatSelesai: string;
	jamMasuk: string;
	jamPulang: string;
	jadwalHarian?: JadwalHarian[];
};

export type SyncPegawaiItem = { pegawaiId: string; nomorUrut: number; isNew: boolean };

export type PresensiLogEntry = {
	waktu: string;
	status: number;
	fotoUrl: string | null;
	isLuarRadius: number;
} | null;

export type PresensiReportPegawai = {
	eselon: string;
	pangkat: string;
	jenisPegawai: string;
	golongan: string;
	jabatan: string;
	nip: string;
	nama: string;
	nomorUrut: number;
	pegawaiId: string;
};

export type PresensiStatusHari = 'hari_kerja' | 'hari_libur';
export type PresensiStatusPegawai =
	| 'hadir'
	| 'cuti'
	| 'sakit'
	| 'tugas'
	| 'alpa'
	| 'belum_presensi'
	| 'libur';

export type PresensiReportStatus = {
	statusHari: PresensiStatusHari;
	statusPegawai: PresensiStatusPegawai;
	keterangan: string | null;
};

export type PresensiLogSet = {
	masuk: PresensiLogEntry;
	pulang: PresensiLogEntry;
	mulaiIstirahat: PresensiLogEntry;
	selesaiIstirahat: PresensiLogEntry;
	status: PresensiReportStatus;
	jamKerja: number;
	jamKerjaEfektif: number;
};

export type PresensiReportHarianPegawai = PresensiReportPegawai & { presensiLog: PresensiLogSet };

export type PresensiReportBulananPegawai = PresensiReportPegawai & {
	presensiLogs: Record<string, PresensiLogSet>;
	jumlahPresensi: {
		totalHari: number;
		hariHadir: number;
		jamKerja: number;
		jamKerjaEfektif: number;
		hariCuti: number;
		hariSakit: number;
		hariTugas: number;
		hariAlpa: number;
	};
};

export type PresensiReportHariLiburItem = {
	tanggal: string;
	tipe: 'libur_nasional' | 'cuti_bersama' | 'libur_jadwal';
	keterangan: string;
};

export type ReportPresensiPengaturanItem = {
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
};

export type ReportPresensiPengaturan = {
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
	hariLibur: PresensiReportHariLiburItem[];
	hariKerjaTarget: number;
	jamKerjaHarianTarget: number;
	jamKerjaTarget: number;
	items: ReportPresensiPengaturanItem[];
	jadwalHarian: JadwalHarian[];
};

export type PresensiReportBase = {
	bulan: number;
	tahun: number;
	pengaturan: ReportPresensiPengaturan;
	skpd: PresensiSkpdInfo;
};

export type PresensiReportHarian = PresensiReportBase & {
	tanggal: string;
	presensiPegawai: PresensiReportHarianPegawai[];
};

export type PresensiReportBulanan = PresensiReportBase & {
	bulan: number;
	tahun: number;
	presensiPegawai: PresensiReportBulananPegawai[];
};

export type PresensiHariLibur = {
	id: string;
	tanggal: string;
	nama: string;
	tipe: string;
	keterangan: string | null;
	dokumenUrl: string | null;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

export type PresensiHariLiburDetail = {
	id: string;
	tanggal: string[];
	nama: string;
	tipe: 'libur_nasional' | 'cuti_bersama';
	keterangan: string | null;
	dokumenUrl: string | null;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

export type PresensiHariLiburInput = {
	tanggal: string[];
	nama: string;
	tipe: 'libur_nasional' | 'cuti_bersama';
	keterangan?: string | null;
	dokumenUrl?: string | null;
};

export type PresensiAbsen = {
	id: string;
	skpdId: string;
	pegawaiId: string;
	tanggal: string;
	tipe: 'cuti' | 'sakit' | 'tugas';
	keterangan: string | null;
	dokumenUrl: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string | null;
	updatedBy: string | null;
	// pegawai?: { nama: string; nip: string; skpdId: string };
	nama: string;
	nip: string;
	// skpdId: string;
	verifikatorId?: string | null;
	waktuVerifikasi?: string | null;
	alasanPenolakan?: string | null;
	namaVerifikator?: string | null;
};

export type PresensiAbsenDetail = {
	id: string;
	createdAt: string;
	updatedAt: string;
	skpdId: string;
	keterangan: string | null;
	status: number;
	createdBy: string;
	updatedBy: string;
	pegawaiId: string;
	tipe: 'cuti' | 'sakit' | 'tugas';
	dokumenUrl: string | null;
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	pegawai: { nama: string; nip: string | null };
	tanggal: string[];
};

export type PresensiAbsenInput = {
	pegawaiId: string;
	tanggal: string[];
	tipe: 'cuti' | 'sakit' | 'tugas';
	keterangan?: string | null;
	dokumenUrl?: string | null;
	status?: number;
};

export type PresignedAbsenUrlInput = {
	contentType: 'image/jpeg' | 'image/png' | 'image/jpg' | 'image/webp' | 'application/pdf';
	type: 'cuti' | 'sakit' | 'tugas' | 'libur';
	tanggal: string;
	pegawaiId?: string;
	userId: string;
};

export type PresignedAbsenUrlResponse = { uploadUrl: string; fileUrl: string };
