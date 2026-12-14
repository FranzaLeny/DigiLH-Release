import type {
	perjalananDinas,
	perjalananDinasDasar,
	perjalananDinasLaporan,
	perjalananDinasPelaksana,
	perjalananDinasTujuan
} from './perjalanan-dinas.schema';

export type PerjalananDinasDasarRow = typeof perjalananDinasDasar.$inferSelect;

export type PerjalananDinasDasarInsert = typeof perjalananDinasDasar.$inferInsert;

export type PerjalananDinasDasarInput = Omit<
	PerjalananDinasDasarInsert,
	'updatedBy' | 'updatedAt' | 'createdAt' | 'createdBy' | 'perjalananDinasId'
>;

export type PerjalananDinasDasarUpdate = Partial<PerjalananDinasDasarInput>;

export type PerjalananDinasTujuanRow = typeof perjalananDinasTujuan.$inferSelect;

export type PerjalananDinasTujuanInsert = typeof perjalananDinasTujuan.$inferInsert;

export type PerjalananDinasTujuanInput = Omit<
	PerjalananDinasTujuanInsert,
	'updatedBy' | 'updatedAt' | 'createdAt' | 'createdBy' | 'perjalananDinasId'
>;

export type PerjalananDinasTujuanUpdate = Partial<PerjalananDinasTujuanInput>;

export type PerjalananDinasPelaksanaRow = typeof perjalananDinasPelaksana.$inferSelect;

export type PerjalananDinasPelaksanaInsert = typeof perjalananDinasPelaksana.$inferInsert;

export type PerjalananDinasPelaksanaInput = Omit<
	PerjalananDinasPelaksanaInsert,
	'updatedBy' | 'updatedAt' | 'createdAt' | 'createdBy' | 'perjalananDinasId'
>;

export type PerjalananDinasPelaksanaUpdate = Partial<PerjalananDinasPelaksanaInput>;

export type PerjalananDinasRow = typeof perjalananDinas.$inferSelect;
export type PerjalananDinasColumnKey = keyof PerjalananDinasRow;
export type PerjalananDinasInsert = typeof perjalananDinas.$inferInsert;

export type PerjalananDinasInput = Omit<
	PerjalananDinasInsert,
	'updatedBy' | 'updatedAt' | 'createdAt' | 'createdBy' | 'status' | 'spdStatus'
> & { dasar?: string[]; tujuan?: string[]; pelaksana?: PerjalananDinasPelaksanaInput[] };

export type PerjalananDinasUpdate = Partial<PerjalananDinasInput> & {
	status?: number;
	spdStatus?: number;
};

export type PerjalananDinasList = Pick<
	PerjalananDinasRow,
	| 'id'
	| 'status'
	| 'withSpd'
	| 'tanggal'
	| 'tanggalBerangkat'
	| 'tempatTujuan'
	| 'maksudPd'
	| 'updatedBy'
	| 'isLanjutan'
	| 'spdStatus'
	| 'maksudPdLanjutan'
>;

export type PerjalananDinasLaporanRow = typeof perjalananDinasLaporan.$inferSelect;
export type PerjalananDinasLaporanInsert = typeof perjalananDinasLaporan.$inferInsert;
export type PerjalananDinasLaporanInput = Omit<
	PerjalananDinasLaporanInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'
>;

export interface PerjalananDinasRekapQuery {
	skpdId: string;
	tahun: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
	pegawaiId?: string;
	status?: number | number[];
}

export interface PerjalananDinasRekapPerjalanan {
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
}

export interface PerjalananDinasRekapItem {
	id: string;
	pegawaiId: string | null;
	nama: string;
	nip: string | null;
	jabatan: string;
	pangkatGol: string | null;
	jenisPegawai: PerjalananDinasPelaksanaRow['jenisPegawai'];
	totalPerjalanan: number;
	totalHari: number;
	perjalanan: PerjalananDinasRekapPerjalanan[];
}
