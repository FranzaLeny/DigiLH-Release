export type LapRkaTapdAnggota = { id: string; nip: string; nama: string; jabatan: string };

export type LapRkaKepalaSkpd = {
	jabatanKepalaSkpd: string;
	namaKepalaSkpd: string;
	nipKepalaSkpd: string;
	pangkatKepalaSkpd: string;
	kepalaSkpdPegawaiId: string;
};

export type LapRkaJadwal = {
	id: string;
	namaSubTahap: string;
	tahun: number;
	isPerubahan: number;
	waktuMulai: string | Date;
	waktuSelesai: string | Date;
};

export type ReportSettings = LapRkaKepalaSkpd & {
	tanggalTtd: string;
	fontSize: number;
	fontFamily: string;
	marginTop: number;
	marginBottom: number;
	marginLeft: number;
	marginRight: number;
	namaDaerah: string;
	paddingVertical: number;
	paddingHorizontal: number;
	lineHeight: number;
	lokasiTtd: string;
	showPembahasan?: boolean;
	showTapd?: boolean;
	showAs: 'murni' | 'perubahan';
	excelFormulaType?: 'sum' | 'subtotal';
};
