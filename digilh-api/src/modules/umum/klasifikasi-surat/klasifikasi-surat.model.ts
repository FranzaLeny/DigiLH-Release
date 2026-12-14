import type { KATEGORI_SURAT } from '@core/constants/surat';

import type { suratKlasifikasi } from './klasifikasi-surat.schema';

export type KategoriSurat = (typeof KATEGORI_SURAT)[number];

export type SuratKlasifikasiRow = typeof suratKlasifikasi.$inferSelect;
export type KlasifikasiColumnKey = keyof SuratKlasifikasiRow;
export type SuratKlasifikasiInsert = typeof suratKlasifikasi.$inferInsert;
export type SuratKlasifikasiInput = Omit<
	SuratKlasifikasiInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'status'
>;

export type SuratKlasifikasiUpdateInput = Partial<
	Pick<
		SuratKlasifikasiInsert,
		'kode' | 'nama' | 'keterangan' | 'kodefikasi' | 'pertimbangan' | 'kategori' | 'status'
	>
>;
