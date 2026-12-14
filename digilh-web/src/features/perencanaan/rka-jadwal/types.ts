export type RkaJadwalRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	tahun: number;
	status: number;
	createdBy: string;
	updatedBy: string;
	sipdId: number | null;
	syncAt: number | null;
	namaTahap: string | null;
	isPerubahan: number;
	isSipd: number;
	geserKhusus: number;
	namaSubTahap: string;
	tahapId: string;
	waktuMulai: string;
	waktuSelesai: string;
	sipdJadwalPenatausahaanId: number | null;
	sipdJadwalPenatausahaan: string | null;
};

export type RkaJadwalCreateInput = CreateInput<
	RkaJadwalRow,
	| 'tahun'
	| 'isPerubahan'
	| 'geserKhusus'
	| 'namaSubTahap'
	| 'tahapId'
	| 'waktuMulai'
	| 'waktuSelesai'
>;

export type RkaJadwalUpdateInput = { status: number } | Partial<RkaJadwalCreateInput>;

export type RkaJadwalListItem = Pick<
	RkaJadwalRow,
	| 'id'
	| 'tahun'
	| 'isPerubahan'
	| 'namaSubTahap'
	| 'namaTahap'
	| 'waktuMulai'
	| 'waktuSelesai'
	| 'status'
	| 'sipdJadwalPenatausahaan'
>;

export type RkaJadwal = RkaJadwalRow & {
	createdByUser?: { name: string; username: string | null };
	updatedByUser?: { name: string; username: string | null };
};

export type GetOneRkaJadwalParams = Record<string, never>;

export type GetRkaJadwalParams = {
	page?: number | string;
	limit?: number | string;
	search?: string;
	isPeta?: number | string;
	tahun?: number | string;
	isPerubahan?: number | string;
	tahapId?: string;
	status?: number | string;
};

export type RkaJadwalActiveParams = { tahun?: number; isPerubahan?: number; isSipd?: number };
