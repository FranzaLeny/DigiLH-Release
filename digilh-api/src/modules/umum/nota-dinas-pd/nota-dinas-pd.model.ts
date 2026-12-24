import type { notaDinasPd, notaDinasPdPelaksana } from './nota-dinas-pd.schema';

export type NotaDinasPdRow = typeof notaDinasPd.$inferSelect;
export type NotaDinasPdInsert = typeof notaDinasPd.$inferInsert;
export type NotaDinasPdColumnKey = keyof typeof notaDinasPd.$inferSelect;

export type NotaDinasPdPelaksanaRow = typeof notaDinasPdPelaksana.$inferSelect;
export type NotaDinasPdPelaksanaInsert = typeof notaDinasPdPelaksana.$inferInsert;

export interface NotaDinasPdPelaksanaInput {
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
}

export interface NotaDinasPdInput {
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
}

export type NotaDinasPdUpdateInput = Partial<NotaDinasPdInput>;

export interface GenerateNotaDinasDariPdInput {
	perjalananDinasId: string;
	gunakanAi?: boolean;
}

export interface NotaDinasRkaReference {
	subBlId: string;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSubGiat: string;
	namaSubGiat: string;
	sumberDana: string | null;
	pembebananKegiatan: string;
}

export interface NotaDinasPdDraftSuggestion {
	perjalananDinasId: string;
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
	referensiRka: NotaDinasRkaReference | null;
}
