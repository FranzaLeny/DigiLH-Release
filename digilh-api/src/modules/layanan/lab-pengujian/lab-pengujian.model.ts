import type { PenomoranRow } from '@modules/umum/penomoran/penomoran.model';

import type { labPengujian, labPengujianDetail } from './lab-pengujian.schema';

export type LabPengujianRow = typeof labPengujian.$inferSelect;
export type LabPengujianListRow = LabPengujianRow & {
	klasifikasiKode: string | null;
	penomoranTemplate: string | null;
	penomoranKode: string | null;
	kodeSkpd: string | null;
};
export type NewLabPengujian = typeof labPengujian.$inferInsert;

export type LabPengujianDetailRow = typeof labPengujianDetail.$inferSelect;
export type NewLabPengujianDetail = typeof labPengujianDetail.$inferInsert;

export interface LabPengujianDetailInput {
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
	jenisRumus?: 'do' | 'linear' | 'range' | 'none' | null;
	keterangan?: string | null;
}

export type LabPengujianInput = Pick<
	NewLabPengujian,
	| 'penomoranId'
	| 'klasifikasiId'
	| 'nomorTemplate'
	| 'permohonanId'
	| 'kopSuratId'
	| 'namaLokasi'
	| 'alamatLokasi'
	| 'latitude'
	| 'longitude'
	| 'tanggalSampling'
	| 'jenisContoh'
	| 'kondisiContoh'
	| 'metodeSampling'
	| 'persyaratanKesesuaian'
	| 'metodePengujian'
	| 'tempatTtd'
	| 'suhuUdara'
	| 'kondisiCuaca'
	| 'penandatangan1Id'
	| 'penandatangan2Id'
	| 'penandatangan1Nama'
	| 'penandatangan1Nip'
	| 'penandatangan1Jabatan'
	| 'penandatangan1Pangkat'
	| 'penandatangan2Nama'
	| 'penandatangan2Nip'
	| 'penandatangan2Jabatan'
	| 'penandatangan2Pangkat'
	| 'catatanLapangan'
	| 'kesimpulan'
	| 'tanggal'
> & { detail: LabPengujianDetailInput[]; titikPantauId?: string };

export type LabPengujianUpdateInput = Partial<LabPengujianInput & Pick<NewLabPengujian, 'status'>>;

export type LabPengujianDetailData = LabPengujianRow & {
	nomor: string | null;
	parameterPengujian: string;
	penomoran?: PenomoranRow | null;
	klasifikasi?: { id: string; kode: string; nama: string } | null;
	detail: LabPengujianDetailRow[];
};

export interface LabPengujianQueryFilter {
	search?: string;
	tahun?: number;
	penomoranId?: string;
	status?: number;
	page?: number;
	limit?: number;
}
