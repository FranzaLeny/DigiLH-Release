import type {
	InputCreateSchema,
	InputParameterItemSchema,
	InputUpdateSchema,
	OutputCreateSchema,
	OutputParameterItemSchema,
	OutputUpdateSchema
} from './schema';

export type JenisPemohon = 'internal_dinas' | 'pihak_ketiga';

export type LabPermohonanParameterItem = {
	id?: string;
	permohonanId?: string;
	parameterId: string;
	metodeId: string;
	namaParameter: string;
	satuan: string;
	metode: string;
	biaya: string;
	dasarHukumBiaya?: string | null;
	createdAt?: string;
	updatedAt?: string;
};

export type LabPermohonanRow = {
	id: string;
	nomorUrut: number;
	jenis: JenisPemohon | string;
	tahun: number;
	tanggal: string;
	namaPemohon: string;
	kontakPemohon: string;
	alamatPemohon: string | null;
	titikPantauId: string | null;
	namaLokasi: string;
	alamatLokasi: string;
	latitude: string | null;
	longitude: string | null;
	totalBiaya: string;
	catatan: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string | null;
	updatedBy: string | null;
};

export type LabPermohonanDetail = LabPermohonanRow & {
	nomor?: string;
	parameter: LabPermohonanParameterItem[];
	titikPantau?: {
		id: string;
		nama: string;
		alamat: string;
		latitude: string | null;
		longitude: string | null;
	} | null;
};

export type LabPermohonan = LabPermohonanDetail;
export type LabPermohonanListItem = LabPermohonanRow & { nomor?: string };

export type LabPermohonanParameterInput = {
	parameterId: string;
	metodeId: string;
	namaParameter: string;
	satuan: string;
	metode: string;
	biaya: string;
	dasarHukumBiaya?: string | null;
};

export type LabPermohonanCreateInput = {
	jenis: string;
	tanggal: string;
	namaPemohon: string;
	kontakPemohon: string;
	alamatPemohon?: string | null;
	titikPantauId?: string | null;
	namaLokasi: string;
	alamatLokasi: string;
	latitude?: string | null;
	longitude?: string | null;
	catatan?: string | null;
	parameter: LabPermohonanParameterInput[];
};

export type LabPermohonanUpdateInput = Partial<LabPermohonanCreateInput> | { status: number };

export type GetLabPermohonanListParams = {
	status?: number;
	jenis?: string;
	search?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
};

export type LabPermohonanQueryFilter = GetLabPermohonanListParams;

export type LabPermohonanParameterDetailInput = OutputParameterItemSchema;
export type InputDetailItemSchema = InputParameterItemSchema;
export type OutputDetailItemSchema = OutputParameterItemSchema;
export type InputLabPermohonanCreateSchema = InputCreateSchema;
export type OutputLabPermohonanCreateSchema = OutputCreateSchema;
export type InputLabPermohonanUpdateSchema = InputUpdateSchema;
export type OutputLabPermohonanUpdateSchema = OutputUpdateSchema;
