export const STATUS = {
	DELETED: -100,
	INACTIVE: -10,
	DRAFT: 0,
	REJECTED: 1,
	PENDING: 2,
	ACCEPTED: 5,
	ACTIVE: 10,
	APPROVED: 11,
	REGISTERED: 20,
	FINALIZED: 30,
	PUBLISHED: 50,
	ARCHIVED: 100,
	LOCKED: 200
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
