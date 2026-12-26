export type SkpdRow = {
	id: string;
	kode: string;
	skpdId?: string | null;
	nama: string;
	singkatan?: string | null;
	isSkpd: number;
	isSubUnit: number;
	status: number;
	isDefault: number | null;
	sipdDaerahId?: number | null;
	sipdKecamatanId?: number | null;
	sipdSkpdId?: number | null;
	sipdId?: number | null;
	sipdBidurIds: number[];
	createdBy: string;
	updatedBy: string;
	createdAt: string;
	updatedAt: string;
};

export type SkpdCreateInput = CreateInput<SkpdRow, 'kode' | 'nama'>;

export type SkpdUpdateInput =
	{ status: number; isDefault?: number | null } | Partial<SkpdCreateInput>;

export type SkpdListItem = Pick<
	SkpdRow,
	| 'id'
	| 'kode'
	| 'nama'
	| 'createdBy'
	| 'status'
	| 'skpdId'
	| 'singkatan'
	| 'isSkpd'
	| 'isSubUnit'
	| 'isDefault'
> & { skpd?: SkpdListItem | null };

export type Skpd = SkpdRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	subSkpd: SkpdListItem[];
	skpd: SkpdListItem | null;
};

export type SkpdSipd = {
	daerahId: number | null;
	kecamatanId: number | null;
	skpdId: number | null;
	sipdId: number | null;
	bidurIds: number[];
};

export type SkpdUsedBy =
	| 'spj'
	| 'rak'
	| 'rka-sub-kegiatan'
	| 'surat-keluar'
	| 'surat-masuk'
	| 'surat-pengantar'
	| 'perjalanan-dinas'
	| 'nota-dinas-pd'
	| 'penomoran'
	| 'pegawai'
	| 'presensi'
	| 'kop-surat';

export type SkpdPrerequisites = {
	skpdId: string;
	tahun: number;
	hasKopSurat: boolean;
	hasPegawai: boolean;
	hasSubKegiatan: boolean;
	hasPenomoranSt: boolean;
	hasPenomoranSpd: boolean;
	hasPenomoranSk: boolean;
};

export type GetSkpdParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
	isSkpd?: number;
	isSubUnit?: number;
	usedBy?: SkpdUsedBy | SkpdUsedBy[];
	sort?: string;
};

export type GetOneSkpdParams = { include?: 'subSkpd' | 'subSkpd'[] };
