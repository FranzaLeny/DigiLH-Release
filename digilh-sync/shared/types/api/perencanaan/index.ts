import type {
	SyncAkunSchema,
	SyncDaerahSchema,
	SyncJadwalSchema,
	SyncMapAkunTahunSchema,
	SyncMapStandarHargaAkunSchema,
	SyncMapSumberDanaTahunSchema,
	SyncRkaGiatCapaianSchema,
	SyncRkaGiatHasilSchema,
	SyncRkaGiatOutputSchema,
	SyncRkaGiatSchema,
	SyncRkaPembiayaanSchema,
	SyncRkaPendapatanSchema,
	SyncRkaSkpdSchema,
	SyncRkaSubGiatDanaSchema,
	SyncRkaSubGiatLabelSchema,
	SyncRkaSubGiatLokasiSchema,
	SyncRkaSubGiatOutputSchema,
	SyncRkaSubGiatRinciKelSchema,
	SyncRkaSubGiatRinciKetSchema,
	SyncRkaSubGiatRinciSchema,
	SyncRkaSubGiatSchema,
	SyncRkaSubGiatTagSchema,
	SyncSatuanSchema,
	SyncSkpdSchema,
	SyncStandarHargaSchema,
	SyncSumberDanaSchema,
	SyncTahapanSchema
} from '@electron/validator/perencanaan';
import type z from 'zod';

export type SyncGenericResponse = { id: string }[];

// SKPD
export type SyncSkpdPatchPayload = z.input<typeof SyncSkpdSchema>[];

// Daerah
export type SyncDaerahPatchPayload = z.input<typeof SyncDaerahSchema>[];

// Jadwal
export type SyncJadwalPatchPayload = z.input<typeof SyncJadwalSchema>[];

// Akun
export type SyncAkunPatchPayload = z.input<typeof SyncAkunSchema>[];
export type SyncMapAkunTahunPatchPayload = z.input<typeof SyncMapAkunTahunSchema>[];

// Satuan
export type SyncSatuanPatchPayload = z.input<typeof SyncSatuanSchema>[];

// Sumber Dana
export type SyncSumberDanaPatchPayload = z.input<typeof SyncSumberDanaSchema>[];
export type SyncMapSumberDanaTahunPatchPayload = z.input<typeof SyncMapSumberDanaTahunSchema>[];

// Standar Harga
export type SyncStandarHargaPatchPayload = z.input<typeof SyncStandarHargaSchema>[];
export type SyncMapStandarHargaAkunPatchPayload = z.input<typeof SyncMapStandarHargaAkunSchema>[];

// Tahapan
export type SyncTahapanPatchPayload = z.input<typeof SyncTahapanSchema>[];

// RKA SKPD
export type SyncRkaSkpdPatchPayload = z.input<typeof SyncRkaSkpdSchema>[];

// RKA Giat
export type SyncRkaGiatPatchPayload = z.input<typeof SyncRkaGiatSchema>[];
export type SyncRkaGiatCapaianPatchPayload = z.input<typeof SyncRkaGiatCapaianSchema>[];
export type SyncRkaGiatOutputPatchPayload = z.input<typeof SyncRkaGiatOutputSchema>[];
export type SyncRkaGiatHasilPatchPayload = z.input<typeof SyncRkaGiatHasilSchema>[];

// RKA Sub Giat
export type SyncRkaSubGiatPatchPayload = z.input<typeof SyncRkaSubGiatSchema>[];
export type SyncRkaSubGiatDanaPatchPayload = z.input<typeof SyncRkaSubGiatDanaSchema>[];
export type SyncRkaSubGiatLabelPatchPayload = z.input<typeof SyncRkaSubGiatLabelSchema>[];
export type SyncRkaSubGiatLokasiPatchPayload = z.input<typeof SyncRkaSubGiatLokasiSchema>[];
export type SyncRkaSubGiatOutputPatchPayload = z.input<typeof SyncRkaSubGiatOutputSchema>[];
export type SyncRkaSubGiatTagPatchPayload = z.input<typeof SyncRkaSubGiatTagSchema>[];

// RKA Sub Giat Rinci
export type SyncRkaSubGiatRinciPatchPayload = z.input<typeof SyncRkaSubGiatRinciSchema>[];
export type SyncRkaSubGiatRinciKelPatchPayload = z.input<typeof SyncRkaSubGiatRinciKelSchema>[];
export type SyncRkaSubGiatRinciKetPatchPayload = z.input<typeof SyncRkaSubGiatRinciKetSchema>[];

// RKA Pendapatan & Pembiayaan
export type SyncRkaPendapatanPatchPayload = z.input<typeof SyncRkaPendapatanSchema>[];
export type SyncRkaPembiayaanPatchPayload = z.input<typeof SyncRkaPembiayaanSchema>[];
