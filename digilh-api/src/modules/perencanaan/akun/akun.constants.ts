export const FLAG_FIELDS = [
	'isLocked',
	'setInput',
	'setKabKota',
	'setProv',
	'setPerjadin'
] as const;

const JENIS_AKUN = ['isBl', 'isPembiayaan', 'isPendapatan'] as const;

const JENIS_AKUN_BELANJA = [
	'isGajiAsn',
	'isBarjas',
	'isBunga',
	'isSubsidi',
	'isHibahBrg',
	'isHibahUang',
	'isSosialBrg',
	'isSosialUang',
	'isBagiHasil',
	'isBankeuUmum',
	'isBankeuKhusus',
	'isBtt',
	'isBos',
	'isModalTanah',
	'setLokus'
] as const;

export const FILTER_AKUN_KEYS = [...JENIS_AKUN_BELANJA, ...JENIS_AKUN];

export type FilterJenisAkunBelanjaKeys = (typeof JENIS_AKUN_BELANJA)[number];

export type FilterJenisAkunKeys = (typeof JENIS_AKUN)[number];

export type FilterFlagAkunKeys = (typeof FLAG_FIELDS)[number];

export type FilterAkunKeys = FilterJenisAkunBelanjaKeys | FilterJenisAkunKeys | FilterFlagAkunKeys;
