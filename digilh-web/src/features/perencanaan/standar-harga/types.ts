import type { AkunPerencanaanListItem } from '../akun/types';

export type StandarHargaRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	tahun: number;
	status: number;
	createdBy: string;
	updatedBy: string;
	sipdDaerahId: number | null;
	sipdId: number | null;
	syncAt: number | null;
	isSipd: number;
	satuan: string;
	harga: number;
	kelompok: number;
	kodeKelStandarHarga: string;
	kodeStandarHarga: string;
	namaKelStandarHarga: string;
	namaStandarHarga: string;
	nilaiTkdn: number;
	tipeStandarHarga: string;
	isPdn: number;
	spek: string | null;
	sipdKelStandarHargaId: number | null;
};

export type StandarHargaCreateInput = CreateInput<
	StandarHargaRow,
	| 'harga'
	| 'kelompok'
	| 'kodeKelStandarHarga'
	| 'kodeStandarHarga'
	| 'namaKelStandarHarga'
	| 'namaStandarHarga'
	| 'nilaiTkdn'
	| 'satuan'
	| 'tahun'
	| 'tipeStandarHarga'
	| 'isPdn'
	| 'isSipd'
>;

export type StandarHargaUpdateInput = { status: number } | Partial<StandarHargaCreateInput>;

export type StandarHargaListItem = Pick<
	StandarHargaRow,
	| 'id'
	| 'harga'
	| 'kelompok'
	| 'kodeStandarHarga'
	| 'namaStandarHarga'
	| 'satuan'
	| 'tipeStandarHarga'
	| 'tahun'
	| 'status'
	| 'nilaiTkdn'
	| 'spek'
>;

export type StandarHarga = StandarHargaRow & { akun?: AkunPerencanaanListItem[] };

export type GetStandarHargaParams = {
	page?: number;
	limit?: number;
	search?: string;
	tahun?: number;
	kelompok?: number;
	tipeStandarHarga?: string;
	kodeKelStandarHarga?: string;
	kodeStandarHarga?: string;
	akunId?: string;
	status?: number;
	isSipd?: number;
	sort?: string | string[];
};
