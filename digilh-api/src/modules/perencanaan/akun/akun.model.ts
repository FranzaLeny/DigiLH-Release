import type { akun } from './akun.schema';

export type AkunRow = typeof akun.$inferSelect;
export type AkunColumnKey = keyof AkunRow;
export type AkunInsert = typeof akun.$inferInsert;
export type AkunInput = Omit<AkunInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'> & {
	tahun?: number[];
};

export type AkunUpdateInput = Partial<
	Pick<
		AkunInsert,
		| 'parentId'
		| 'kodeAkun'
		| 'namaAkun'
		| 'sipdDaerahId'
		| 'sipdJnsDanaId'
		| 'isBagiHasil'
		| 'isBankeuKhusus'
		| 'isBankeuUmum'
		| 'isBarjas'
		| 'isBl'
		| 'isBos'
		| 'isBtt'
		| 'isBunga'
		| 'isGajiAsn'
		| 'isHibahBrg'
		| 'isHibahUang'
		| 'isLocked'
		| 'isModalTanah'
		| 'isPembiayaan'
		| 'isPendapatan'
		| 'isSosialBrg'
		| 'isSosialUang'
		| 'isSubsidi'
		| 'isTkdn'
		| 'level'
		| 'setInput'
		| 'setKabKota'
		| 'setLokus'
		| 'setProv'
	>
> & { tahun?: number[] };
