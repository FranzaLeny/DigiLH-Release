export type AgendaTabKategori =
	'SURAT-KELUAR' | 'SURAT-MASUK' | 'PERJALANAN-DINAS' | 'SURAT-KEPUTUSAN' | 'LHU';

export type SuratKeluarAgendaItem = {
	id: string;
	nomorUrut: number;
	nomorBerkas: number;
	alamatPenerima: string[];
	tanggal: string;
	perihal: string;
	nomorPetunjuk: string | null;
	nomor: string;
	noUrut: number;
	penomoranId: string;
	namaPenomoran: string;
	namaJenisNaskah: string | null;
};

export type GetSuratKeluarAgendaParams = {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	kategori?: 'SURAT-KELUAR' | 'SURAT-KEPUTUSAN' | 'LHU';
};

export type SuratMasukAgendaItem = {
	id: string;
	noUrut: number;
	noBerkas: string | null;
	pengirim: string;
	tanggalSurat: string;
	noSurat: string;
	perihal: string;
	noPetunjuk: string | null;
	noPaket: string | null;
	sifat: string;
	tanggalTerima: string;
	namaPenerima: string;
	nipPenerima: string | null;
	pangkatPenerima: string | null;
	penomoranId: string;
	namaPenomoran: string;
};

export type GetSuratMasukAgendaParams = {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	tanggalMulai?: string;
	tanggalAkhir?: string;
};
