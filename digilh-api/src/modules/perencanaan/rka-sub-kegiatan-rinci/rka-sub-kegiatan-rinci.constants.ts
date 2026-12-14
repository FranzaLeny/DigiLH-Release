import type { akun } from '@modules/perencanaan/akun/akun.schema';
import type { JENIS_BL_VALUES } from '@/core/constants/belanja';

export type JenisBl = (typeof JENIS_BL_VALUES)[number];

export const STANDAR_HARGA_JENIS_BL = new Set<JenisBl>(['BARJAS-MODAL', 'HIBAH-BRG', 'BANSOS-BRG']);

type AkunFilterColumn = keyof Pick<
	typeof akun.$inferSelect,
	| 'isGajiAsn'
	| 'isBarjas'
	| 'isBunga'
	| 'isSubsidi'
	| 'isHibahBrg'
	| 'isHibahUang'
	| 'isSosialBrg'
	| 'isSosialUang'
	| 'isBagiHasil'
	| 'isBankeuUmum'
	| 'isBankeuKhusus'
	| 'isBtt'
	| 'isBos'
	| 'isModalTanah'
	| 'setLokus'
>;

export const JENIS_BL_AKUN_FILTER_MAP: Record<
	JenisBl,
	{ column: AkunFilterColumn; value: number | string }
> = {
	'BTL-GAJI': { column: 'isGajiAsn', value: 1 },
	'BARJAS-MODAL': { column: 'isBarjas', value: 1 },
	BUNGA: { column: 'isBunga', value: 1 },
	SUBSIDI: { column: 'isSubsidi', value: 1 },
	'HIBAH-BRG': { column: 'isHibahBrg', value: 1 },
	HIBAH: { column: 'isHibahUang', value: 1 },
	'BANSOS-BRG': { column: 'isSosialBrg', value: 1 },
	BANSOS: { column: 'isSosialUang', value: 1 },
	'BAGI-HASIL': { column: 'isBagiHasil', value: 1 },
	BANKEU: { column: 'isBankeuUmum', value: 1 },
	'BANKEU-KHUSUS': { column: 'isBankeuKhusus', value: 1 },
	BTT: { column: 'isBtt', value: 1 },
	BOS: { column: 'isBos', value: 1 },
	BLUD: { column: 'setLokus', value: 'blud' },
	TANAH: { column: 'isModalTanah', value: 1 }
};

export const isStandarHargaJenisBl = (jenisBl: JenisBl): boolean => {
	return STANDAR_HARGA_JENIS_BL.has(jenisBl);
};
