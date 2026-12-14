import type { labBakuMutu, labMetodeParameter, labParameter } from './lab-parameter.schema';

export type LabParameterRow = typeof labParameter.$inferSelect;
export type NewLabParameter = typeof labParameter.$inferInsert;

export type LabMetodeParameterRow = typeof labMetodeParameter.$inferSelect;
export type NewLabMetodeParameter = typeof labMetodeParameter.$inferInsert;

export type LabBakuMutuRow = typeof labBakuMutu.$inferSelect;
export type NewLabBakuMutu = typeof labBakuMutu.$inferInsert;

export type LabParameterInput = Pick<
	NewLabParameter,
	'namaParameter' | 'kelompok' | 'satuan' | 'urutan'
> & { metode?: LabMetodeParameterInput; bakuMutu?: LabBakuMutuInput };

export type LabParameterUpdateInput = Partial<
	Pick<NewLabParameter, 'namaParameter' | 'kelompok' | 'satuan' | 'urutan' | 'status'>
>;

export type LabMetodeParameterInput = Pick<
	NewLabMetodeParameter,
	'namaMetode' | 'biaya' | 'dasarHukumBiaya' | 'instruksiKerjaDokumenId' | 'keterangan'
>;

export type LabMetodeParameterUpdateInput = Partial<
	LabMetodeParameterInput & Pick<NewLabMetodeParameter, 'status'>
>;

export interface LabBakuMutuInput {
	nomorRegulasi?: string | null;
	bakuMutu?: string | null;
	jenisRumus: 'do' | 'linear' | 'range' | 'none';
	keterangan?: string | null;
}

export type LabBakuMutuUpdateInput = Partial<LabBakuMutuInput & Pick<NewLabBakuMutu, 'status'>>;

export interface LabParameterQueryFilter {
	search?: string;
	kelompok?: string;
	status?: number;
	page?: number;
	limit?: number;
}

export type LabParameterDetail = LabParameterRow & {
	metode?: LabMetodeParameterRow[];
	bakuMutu?: LabBakuMutuRow[];
};
