export const STATUS = {
	DELETED: -100, // hilang permanen
	INACTIVE: -10, // tidak aktif, bisa diaktifkan lagi
	DRAFT: 0, // belum dipublikasikan (netral)
	REJECTED: 1, // ditolak
	PENDING: 2, // menunggu verifikasi
	ACCEPTED: 5, // diterima
	ACTIVE: 10, // aktif (misalnya masih bisa diedit)
	APPROVED: 11, // disetujui
	REGISTERED: 20, // sudah terdaftar
	FINALIZED: 30, // sudah finalisasi
	PUBLISHED: 50, // sudah dipublikasikan ke publik
	ARCHIVED: 100, // disimpan, tidak aktif tapi masih tersimpan
	LOCKED: 200 // terkunci, tidak bisa diubah
} as const;

export const STATUS_LABEL: Record<number, string> = {
	[STATUS.ACTIVE]: 'Aktif',
	[STATUS.DELETED]: 'Dihapus',
	[STATUS.INACTIVE]: 'Tidak Aktif',
	[STATUS.ARCHIVED]: 'Arsip',
	[STATUS.LOCKED]: 'Dikunci',
	[STATUS.DRAFT]: 'Draft',
	[STATUS.PUBLISHED]: 'Dipublikasi',
	[STATUS.REGISTERED]: 'Terdaftar',
	[STATUS.ACCEPTED]: 'Diterima',
	[STATUS.FINALIZED]: 'Selesai',
	[STATUS.REJECTED]: 'Ditolak',
	[STATUS.PENDING]: 'Menunggu Verifikasi',
	[STATUS.APPROVED]: 'Disetujui'
};

export type StatusLabel = keyof typeof STATUS;

export type StatusType = (typeof STATUS)[keyof typeof STATUS];

export const STATUS_BY_VALUE = Object.fromEntries(
	Object.entries(STATUS).map(([key, value]) => [value, key])
) as Record<StatusType, StatusLabel>;

export const STATUS_KEYS = Object.keys(STATUS) as StatusLabel[];

export const STATUS_VALUES = Object.values(STATUS) as (StatusType | number)[];
