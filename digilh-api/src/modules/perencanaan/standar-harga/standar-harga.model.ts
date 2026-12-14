import type { standarHarga } from './standar-harga.schema';

export type StandarHargaRow = typeof standarHarga.$inferSelect;
export type StandarHargaColumnKey = keyof StandarHargaRow;
export type StandarHargaInsert = typeof standarHarga.$inferInsert;

export type StandarHargaInput = Omit<
	StandarHargaInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
> & { akunId?: string[] | null };

export type StandarHargaUpdateInput = Partial<
	Pick<
		StandarHargaInsert,
		| 'harga'
		| 'kelompok'
		| 'kodeKelStandarHarga'
		| 'kodeStandarHarga'
		| 'namaKelStandarHarga'
		| 'namaStandarHarga'
		| 'nilaiTkdn'
		| 'satuan'
		| 'tahun'
		| 'tipeStandarHarga'
		| 'status'
		| 'isPdn'
		| 'isSipd'
		| 'spek'
		| 'sipdId'
		| 'sipdDaerahId'
		| 'sipdKelStandarHargaId'
	>
> & { akunId?: string[] | null };
