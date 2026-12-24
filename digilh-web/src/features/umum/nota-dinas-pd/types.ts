import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import type { KopSurat } from '@/features/umum/kop-surat/types';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';

export type NotaDinasPdPelaksanaInput = {
	nomorUrut?: number;
	eselon?: number;
	pegawaiId?: string | null;
	nama: string;
	nip?: string | null;
	pangkatGol?: string | null;
	jabatan: string;
	unitKerja: string;
	tanggalLahir?: string | null;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	keterangan?: string | null;
	isPengikut?: number;
};

export type NotaDinasPdPelaksana = NotaDinasPdPelaksanaInput & {
	id: string;
	notaDinasPdId: string;
	pangkatGolongan?: {
		kode: string;
		pangkat: string | null;
		golongan: string;
		ruang: string | null;
	} | null;
};

export type ReferensiRkaNotaDinas = {
	subBlId: string;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSubGiat: string;
	namaSubGiat: string;
	sumberDana: string | null;
	pembebananKegiatan: string;
};

export type NotaDinasPdInput = {
	perjalananDinasId?: string | null;
	skpdId: string;
	namaSkpd: string;
	tahun?: number;
	penomoranId: string;
	klasifikasiId: string;
	kopSuratId?: string | null;
	tanggal?: string | null;
	noTemplate?: string | null;
	tujuanSurat: string[];
	tembusan?: string[];
	perihal?: string | null;
	isiRingkas?: string | null;
	keterangan?: string | null;
	dasar: string[];
	kodeKegiatan?: string | null;
	namaKegiatan?: string | null;
	kodeSubGiat?: string | null;
	namaSubGiat?: string | null;
	latarBelakangKinerja: string;
	latarBelakangMasalah: string;
	hasilDiharapkan: string[];
	pernyataanDana: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	tempatTujuan: string;
	maksudPd: string;
	subBlId?: string | null;
	akunId?: string | null;
	pembebananKegiatan?: string | null;
	sumberDana?: string | null;
	kodeRekening?: string | null;
	tempatTtd: string;
	pegawaiTtdId?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	pangkatTtd?: string | null;
	nipTtd?: string | null;
	pelaksana: NotaDinasPdPelaksanaInput[];
};

export type NotaDinasPdListItem = {
	id: string;
	perjalananDinasId?: string | null;
	suratKeluarId: string | null;
	skpdId: string;
	namaSkpd: string;
	penomoranId: string;
	klasifikasiId: string;
	tahun: number;
	tanggal: string | null;
	noTemplate: string | null;
	noUrut: number;
	klasifikasiKode?: string | null;
	penomoranTemplate?: string | null;
	penomoranKode?: string | null;
	kodeSkpd?: string | null;
	perihal: string;
	kodeKegiatan: string | null;
	namaKegiatan: string | null;
	kodeSubGiat: string | null;
	namaSubGiat: string | null;
	tempatTujuan: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	status: number;
	createdBy: string;
	namaPelaksana: string[];
};

export type NotaDinasPdDetail = Omit<NotaDinasPdListItem, 'namaPelaksana'> & {
	kopSuratId: string | null;
	tujuanSurat: string[];
	tembusan: string[];
	isiRingkas: string;
	keterangan: string | null;
	dasar: string[];
	latarBelakangKinerja: string;
	latarBelakangMasalah: string;
	hasilDiharapkan: string[];
	pernyataanDana: string;
	maksudPd: string;
	subBlId: string | null;
	akunId: string | null;
	pembebananKegiatan: string | null;
	sumberDana: string | null;
	kodeRekening: string | null;
	tempatTtd: string;
	pegawaiTtdId: string | null;
	namaTtd: string;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	updatedBy: string;
	createdAt: string;
	updatedAt: string;
	kopSurat?: KopSurat | null;
	akun?: { id: string; kodeAkun: string; namaAkun: string } | null;
	skpd?: {
		id: string;
		kode: string;
		nama: string;
		singkatan: string | null;
		skpdId: string | null;
		isSkpd: number;
		isSubUnit: number;
		isDefault: number;
	} | null;
	penomoran?: PenomoranListItem | null;
	klasifikasi?: SuratKlasifikasiListItem | null;
	pelaksana: NotaDinasPdPelaksana[];
};

export type NotaDinasPdDraftSuggestion = {
	perjalananDinasId?: string | null;
	skpdId: string;
	namaSkpd: string;
	klasifikasiId: string;
	kopSuratId: string | null;
	tanggal: string | null;
	tujuanSurat: string[];
	tembusan: string[];
	perihal: string;
	isiRingkas: string;
	dasar: string[];
	kodeKegiatan: string | null;
	namaKegiatan: string | null;
	kodeSubGiat: string | null;
	namaSubGiat: string | null;
	latarBelakangKinerja: string;
	latarBelakangMasalah: string;
	hasilDiharapkan: string[];
	pernyataanDana: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	tempatTujuan: string;
	maksudPd: string;
	subBlId: string | null;
	akunId: string | null;
	pembebananKegiatan: string | null;
	sumberDana: string | null;
	kodeRekening: string | null;
	tempatTtd: string;
	pegawaiTtdId: string | null;
	namaTtd: string;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	pelaksana: NotaDinasPdPelaksanaInput[];
	referensiRka: ReferensiRkaNotaDinas | null;
};

export type GenerateNotaDinasDariPdInput = { perjalananDinasId: string; gunakanAi?: boolean };

export type NotaDinasPdListParams = {
	page?: number;
	limit?: number;
	search?: string;
	status?: number;
	skpdId?: string;
	tahun?: number;
	sort?: string;
};

export type OpsiPenomoranNotaDinasItem = {
	id: string;
	nama: string;
	kode: string | null;
	template: string | null;
	kodeSkpd: string | null;
	nomorUrut: number;
	tanggalTerakhir: string | null;
	kategori: string;
	tahun: number;
	skpdId: string;
	namaSkpd: string;
	isSubUnit: number;
	parentSkpdId: string | null;
	jenisNaskahNama: string | null;
	jenisNaskahKode: string | null;
};

export type OpsiPenomoranResponse = {
	items: OpsiPenomoranNotaDinasItem[];
	defaultPenomoranId: string | null;
	isSubOpd: boolean;
	parentSkpdId: string | null;
};
