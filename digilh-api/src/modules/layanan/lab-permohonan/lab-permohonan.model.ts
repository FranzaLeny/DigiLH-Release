import type { labPermohonan, labPermohonanParameter } from './lab-permohonan.schema';

export type LabPermohonanRow = typeof labPermohonan.$inferSelect;
export type NewLabPermohonan = typeof labPermohonan.$inferInsert;

export type LabPermohonanParameterRow = typeof labPermohonanParameter.$inferSelect;
export type NewLabPermohonanParameter = typeof labPermohonanParameter.$inferInsert;

export type LabPermohonanParameterInput = Pick<
	NewLabPermohonanParameter,
	'biaya' | 'parameterId' | 'metodeId' | 'metode' | 'namaParameter' | 'satuan' | 'dasarHukumBiaya'
>;

export type LabPermohonanInput = Pick<
	NewLabPermohonan,
	| 'jenis'
	| 'namaPemohon'
	| 'alamatPemohon'
	| 'kontakPemohon'
	| 'tanggal'
	| 'titikPantauId'
	| 'namaLokasi'
	| 'alamatLokasi'
	| 'latitude'
	| 'longitude'
	| 'catatan'
> & { parameter: LabPermohonanParameterInput[] };

export type LabPermohonanUpdateInput = Partial<
	LabPermohonanInput & Pick<NewLabPermohonan, 'status'>
>;

export type LabPermohonanDetail = LabPermohonanRow & { parameter: LabPermohonanParameterRow[] };

export interface LabPermohonanQueryFilter {
	search?: string;
	jenis?: string;
	status?: number;
	page?: number;
	limit?: number;
}
