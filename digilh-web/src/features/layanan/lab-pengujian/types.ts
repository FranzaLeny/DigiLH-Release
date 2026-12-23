import type { JenisRumusBakuMutu } from '@/features/layanan/lab-parameter/types';

export type StatusMutuPij = 'MEMENUHI' | 'CEMAR_RINGAN' | 'CEMAR_SEDANG' | 'CEMAR_BERAT';

export type TahapanDokumen = 'draft' | 'disahkan';

export type EvaluasiParameter = 'MEMENUHI' | 'TIDAK_MEMENUHI';

export type LabPengujianDetailRow = {
	id: string;
	pengujianId: string;
	parameterId: string;
	metodeId: string;
	petugasPengujiId: string;
	petugasPengujiNama: string;
	petugasPengujiNip: string;
	petugasPengujiJabatan: string;
	petugasPengujiPangkat: string;
	bakuMutuId: string | null;
	namaParameter: string;
	kelompokParameter: string;
	satuan: string;
	metode: string;
	hasil: string | null;
	bakuMutu: string | null;
	jenisRumus: JenisRumusBakuMutu | null;
	rasioCiLij: string | null;
	rasioCiLijBaru: string | null;
	keterangan: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string | null;
	updatedBy: string | null;
};

export type LabPengujianRow = {
	id: string;
	penomoranId: string;
	klasifikasiId: string | null;
	nomorUrut: number | null;
	nomorTemplate: string | null;
	klasifikasiKode?: string | null;
	penomoranTemplate?: string | null;
	penomoranKode?: string | null;
	kodeSkpd?: string | null;
	tahun: number;
	permohonanId: string | null;
	titikPantauId: string;
	kopSuratId: string;
	namaLokasi: string;
	alamatLokasi: string | null;
	latitude: string | null;
	longitude: string | null;
	tanggal: string;
	tanggalSampling: string;
	jenisContoh: string;
	kondisiContoh: string;
	metodeSampling: string;
	persyaratanKesesuaian: string | null;
	metodePengujian: string | null;
	suhuUdara: string | null;
	kondisiCuaca: string | null;
	skorPij: string | null;
	penandatangan1Id: string;
	penandatangan2Id: string;
	penandatangan1Nama: string;
	penandatangan1Nip: string;
	penandatangan1Jabatan: string;
	penandatangan1Pangkat: string;
	penandatangan2Nama: string;
	penandatangan2Nip: string;
	penandatangan2Jabatan: string;
	penandatangan2Pangkat: string;
	tempatTtd: string;
	catatanLapangan: string | null;
	kesimpulan: string;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string | null;
	updatedBy: string | null;
};

export type LabPengujianDetailData = LabPengujianRow & {
	nomor: string | null;
	parameterPengujian: string;
	detail: LabPengujianDetailRow[];
	penomoran?: {
		id: string;
		kode: string | null;
		template?: string | null;
		kodeSkpd?: string | null;
		nama: string;
		nomorUrut: number;
		jenisNaskah?: { id: string; kode: string | null; nama: string } | null;
		skpd?: { id: string; kode: string; singkatan: string | null } | null;
	} | null;
	klasifikasi?: { id: string; kode: string; nama: string } | null;
	titikPantau?: {
		id: string;
		nama: string;
		alamat: string;
		latitude: string | null;
		longitude: string | null;
	} | null;
	kopSurat?: { id: string; nama: string } | null;
	permohonan?: { id: string; nomorUrut: number; tahun: number; namaPemohon: string } | null;
	penandatangan1?: { id: string; nama: string; nip: string | null; jabatan: string | null } | null;
	penandatangan2?: { id: string; nama: string; nip: string | null; jabatan: string | null } | null;
};

export type LabPengujian = LabPengujianDetailData;
export type LabPengujianDetail = LabPengujianDetailData;
export type LabPengujianListItem = LabPengujianRow & { nomor?: string | null };

export type LabPengujianDetailInput = {
	parameterId: string;
	metodeId: string;
	petugasPengujiId: string;
	petugasPengujiNama: string;
	petugasPengujiNip: string;
	petugasPengujiJabatan: string;
	petugasPengujiPangkat: string;
	bakuMutuId?: string | null;
	namaParameter: string;
	kelompokParameter: string;
	satuan: string;
	metode: string;
	hasil?: string | null;
	bakuMutu?: string | null;
	jenisRumus?: JenisRumusBakuMutu | null;
	keterangan?: string | null;
};

export type LabPengujianCreateInput = {
	penomoranId: string;
	klasifikasiId?: string | null;
	nomorTemplate?: string | null;
	permohonanId?: string | null;
	titikPantauId?: string;
	kopSuratId: string;
	namaLokasi: string;
	alamatLokasi?: string | null;
	latitude?: string | null;
	longitude?: string | null;
	tanggal: string;
	tanggalSampling: string;
	jenisContoh: string;
	kondisiContoh: string;
	metodeSampling: string;
	persyaratanKesesuaian?: string | null;
	metodePengujian?: string | null;
	tempatTtd: string;
	suhuUdara?: string | null;
	kondisiCuaca?: string | null;
	penandatangan1Id: string;
	penandatangan2Id: string;
	penandatangan1Nama: string;
	penandatangan1Nip: string;
	penandatangan1Jabatan: string;
	penandatangan1Pangkat: string;
	penandatangan2Nama: string;
	penandatangan2Nip: string;
	penandatangan2Jabatan: string;
	penandatangan2Pangkat: string;
	catatanLapangan?: string | null;
	kesimpulan: string;
	detail: LabPengujianDetailInput[];
};

export type LabPengujianUpdateInput = Partial<LabPengujianCreateInput> | { status: number };

export type GetLabPengujianParams = {
	search?: string;
	status?: number;
	tahun?: number;
	penomoranId?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
};

export type LabPengujianQueryFilter = GetLabPengujianParams;

export type ParameterLookupItem = {
	id: string;
	kode: string;
	nama: string;
	kategori: string;
	satuan: string;
	satuanDefault?: string;
	metodeDefaultId?: string | null;
	namaMetodeDefault?: string | null;
};

export type TitikPantauLookupItem = {
	id: string;
	kodeTitik: string;
	namaTitik: string;
	kategoriBadanAir: string;
	namaBadanAir: string;
	lokasiDeskripsi?: string | null;
	latitude?: string | null;
	longitude?: string | null;
};

export type PermohonanLookupItem = {
	id: string;
	nomorPendaftaran: string;
	namaPemohon: string;
	instansiPemohon?: string | null;
	titikPantauId?: string | null;
	kategoriBakuMutu: string;
	lokasiSampling?: string | null;
};
