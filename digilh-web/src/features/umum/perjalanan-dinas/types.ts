import type { KopSurat } from '@/features/umum/kop-surat/types';
import type { Pegawai, PegawaiListItem } from '@/features/umum/pegawai/types';
import type { SuratKlasifikasiListItem } from '../klasifikasi-surat/types';
import type { PangkatGolonganListItem } from '../pangkat-golongan/types';
import type { PenomoranListItem } from '../penomoran/types';
import type { SkpdListItem } from '../skpd/types';

type DasarRow = { id: string; perjalananDinasId: string; dasar: string };
type TujuanRow = { id: string; tujuan: string; perjalananDinasId: string };

export type PelaksanaRow = {
	id: string;
	nama: string;
	nomorUrut: number;
	keterangan: string | null;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	nip: string | null;
	jabatan: string;
	eselon: number;
	tanggalLahir: string | null;
	perjalananDinasId: string;
	pangkatGol: string | null;
	unitKerja: string;
	isPengikut: number;
	pegawaiId: string | null;
};

export type PerjalananDinasRow = {
	id: string;
	notaDinasPdId?: string | null;
	isLanjutan: number;
	withSpd: number;
	tingkatPd: string | null;
	maksudPd: string;
	maksudPdLanjutan: string | null;
	tahun: number;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	alatAngkut: string;
	tempatBerangkat: string;
	tempatTujuan: string;
	kopSuratId: string | null;
	tanggal: string;
	namaTtd: string;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	tempatTtd: string;
	pegawaiTtdId: string | null;
	klasifikasiId: string;
	noTemplate: string | null;
	noUrut: number;
	penomoranId: string;
	status: number;
	spdKopSuratId: string | null;
	spdTanggal: string | null;
	spdNamaTtd: string | null;
	spdJabatanTtd: string | null;
	spdPangkatTtd: string | null;
	spdNipTtd: string | null;
	spdTempatTtd: string | null;
	spdPegawaiTtdId: string | null;
	kodeRekening: string | null;
	subBlId: string | null;
	skpdId: string;
	akunId: string | null;
	spdKlasifikasiId: string | null;
	spdNoTemplate: string | null;
	spdNoUrut: number | null;
	spdPenomoranId: string | null;
	spdStatus: number | null;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

type PelaksanaList = PelaksanaRow;

export type PerjalananDinasListItem = Pick<
	PerjalananDinasRow,
	| 'id'
	| 'notaDinasPdId'
	| 'maksudPd'
	| 'status'
	| 'tanggal'
	| 'spdTanggal'
	| 'tanggalBerangkat'
	| 'tempatTujuan'
	| 'withSpd'
	| 'maksudPdLanjutan'
	| 'spdStatus'
	| 'isLanjutan'
	| 'updatedAt'
	| 'noUrut'
	| 'spdNoUrut'
	| 'jumlahHari'
	| 'tanggalPulang'
	| 'createdBy'
> & { namaPelaksana: string[] };

type PerjalananDinasPelaksanaInput = Pick<
	Pegawai,
	'nama' | 'nip' | 'jabatan' | 'tanggalLahir' | 'jenisPegawai'
> & {
	unitKerja: string;
	pangkatGol?: string | null | undefined;
	keterangan?: string | null | undefined;
	isPengikut: number;
	pegawaiId?: string | null | undefined;
	nomorUrut: number;
};

export type PerjalananDinasCreateInput = Omit<
	CreateInput<PerjalananDinasRow>,
	'spdStatus' | 'noUrut' | 'spdNoUrut'
> & { dasar: string[]; pelaksana: PerjalananDinasPelaksanaInput[]; tujuan: string[] };

export type PerjalananDinasUpdateInput =
	{ status?: number; spdStatus?: number } | Partial<PerjalananDinasCreateInput>;

export type PerjalananDinas = PerjalananDinasRow & {
	dasar: DasarRow[];
	tujuan: TujuanRow[];
	penomoran: PenomoranListItem | null;
	kopSurat: KopSurat | null;
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	pelaksana: (PelaksanaList & {
		pangkatGolongan?: PangkatGolonganListItem | null;
		pegawai?: PegawaiListItem | null;
	})[];
	pegawaiTtd: PegawaiListItem;
	spdPegawaiTtd: PegawaiListItem | null;
	klasifikasi: SuratKlasifikasiListItem;
	spdKopSurat: KopSurat | null;
	spdKlasifikasi: SuratKlasifikasiListItem | null;
	spdPenomoran: PenomoranListItem | null;
	skpd: SkpdListItem | null;
};

export type GetPerjalananDinasParams = {
	search?: string;
	limit?: number;
	page?: number;
	sort?: string | string[];
	status?: number | number[];
	tahun?: number;
	skpdId?: string;
};

export type GetOnePerjalananDinasParams = Record<string, never>;

export type LaporanPelaksanaParams = {
	tanggalMulai: string;
	tanggalAkhir: string;
	status?: number | number[];
	skpdId?: string;
};

export type PerjalananDinasRekapPerjalanan = {
	id: string;
	nomorSt: string | null;
	nomorSpd: string | null;
	tanggalSt: string;
	maksudPd: string;
	tempatTujuan: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	kodeRekening: string | null;
	isPengikut: number;
};

export type PerjalananDinasRekapItem = {
	id: string;
	pegawaiId: string | null;
	nama: string;
	nip: string | null;
	jabatan: string;
	pangkatGol: string | null;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	totalPerjalanan: number;
	totalHari: number;
	perjalanan: PerjalananDinasRekapPerjalanan[];
};

export type GetPerjalananDinasRekapParams = {
	skpdId: string;
	tahun: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	pegawaiId?: string;
	status?: number | number[];
};

export type LaporanPelaksanaItem = {
	nama: string;
	nip: string;
	totalPerjalanan: number;
	totalHari: number;
	pegawaiId?: string | null;
	jabatan: string;
	unitKerja: string;
	totalPerRekening: { kodeRekening: string; jumlah: number }[];
};

export type PelaksanaAktif = {
	pegawaiId: string | null;
	nama: string;
	maksudPd: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	id: string;
	jumlahHari: number;
	tempatTujuan: string;
	spdStatus: number;
	status: number;
};

export type PelaksanaRegister = { nama: string; nip: string | null };

export type PerjalananDinasRegisterEntry = {
	nomorUrut: number;
	id: string;
	nomorSt: string | null;
	tanggalSt: string | null;
	nomorSpd: string | null;
	tanggalSpd: string | null;
	pelaksana: PelaksanaRegister[];
	tujuan: string;
	maksud: string;
	tanggalBerangkat: string;
	tanggalKembali: string;
	keterangan: string;
};

export type RegisteredPerjalananDinasResponse = { items: PerjalananDinasRegisterEntry[] };

export type PerjalananDinasLaporan = {
	id: string;
	perjalananDinasId: string;
	umum: string[];
	dasar: string[];
	maksudTujuan: string;
	kegiatan: string;
	hasil: string[];
	kesimpulan: string;
	penutup: string;
	tempatTtd: string;
	tanggalLaporan: string;
	namaTtd: string;
	jabatanTtd: string;
	pangkatTtd: string | null;
	nipTtd: string | null;
	ttdLines: string[] | null;
	createdAt: string;
	updatedAt: string;
};

export type GenerateLaporanParams = { regenerate?: boolean };

export type GeneratePerjalananDinasDariNotaDinasInput = {
	notaDinasPdId: string;
	gunakanAi?: boolean;
};

export type PerjalananDinasDraftSuggestion = {
	notaDinasPdId: string;
	skpdId: string;
	klasifikasiId: string;
	kopSuratId: string | null;
	tanggal: string;
	tahun: number;
	dasar: string[];
	tujuan: string[];
	tempatBerangkat: string;
	tempatTujuan: string;
	maksudPd: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	jumlahHari: number;
	tingkatPd: string | null;
	alatAngkut: string;
	subBlId: string | null;
	akunId: string | null;
	kodeRekening: string | null;
	tempatTtd: string;
	pegawaiTtdId: string | null;
	namaTtd: string;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	pelaksana: PerjalananDinasPelaksanaInput[];
};
