import type {
	SyncAkunPatchPayload,
	SyncDaerahPatchPayload,
	SyncGenericResponse,
	SyncJadwalPatchPayload,
	SyncMapAkunTahunPatchPayload,
	SyncMapStandarHargaAkunPatchPayload,
	SyncMapSumberDanaTahunPatchPayload,
	SyncRkaGiatCapaianPatchPayload,
	SyncRkaGiatHasilPatchPayload,
	SyncRkaGiatOutputPatchPayload,
	SyncRkaGiatPatchPayload,
	SyncRkaPembiayaanPatchPayload,
	SyncRkaPendapatanPatchPayload,
	SyncRkaSkpdPatchPayload,
	SyncRkaSubGiatDanaPatchPayload,
	SyncRkaSubGiatLabelPatchPayload,
	SyncRkaSubGiatLokasiPatchPayload,
	SyncRkaSubGiatOutputPatchPayload,
	SyncRkaSubGiatPatchPayload,
	SyncRkaSubGiatRinciKelPatchPayload,
	SyncRkaSubGiatRinciKetPatchPayload,
	SyncRkaSubGiatRinciPatchPayload,
	SyncRkaSubGiatTagPatchPayload,
	SyncSatuanPatchPayload,
	SyncSkpdPatchPayload,
	SyncStandarHargaPatchPayload,
	SyncSumberDanaPatchPayload,
	SyncTahapanPatchPayload
} from '@shared/types/api/perencanaan';

import type { TypeSyncApiUrls } from './types';

export type TypesSyncPerencanaan = {
	syncSkpd: { payload: SyncSkpdPatchPayload; response: SyncGenericResponse };
	syncDaerah: { payload: SyncDaerahPatchPayload; response: SyncGenericResponse };
	syncJadwal: { payload: SyncJadwalPatchPayload; response: SyncGenericResponse };

	syncAkun: { payload: SyncAkunPatchPayload; response: SyncGenericResponse };
	syncMapAkunTahun: { payload: SyncMapAkunTahunPatchPayload; response: SyncGenericResponse };
	syncSatuan: { payload: SyncSatuanPatchPayload; response: SyncGenericResponse };
	syncSumberDana: { payload: SyncSumberDanaPatchPayload; response: SyncGenericResponse };
	syncMapSumberDanaTahun: {
		payload: SyncMapSumberDanaTahunPatchPayload;
		response: SyncGenericResponse;
	};
	syncStandarHarga: { payload: SyncStandarHargaPatchPayload; response: SyncGenericResponse };
	syncMapStandarHargaAkun: {
		payload: SyncMapStandarHargaAkunPatchPayload;
		response: SyncGenericResponse;
	};
	syncTahapan: { payload: SyncTahapanPatchPayload; response: SyncGenericResponse };
	syncRkaSkpd: { payload: SyncRkaSkpdPatchPayload; response: SyncGenericResponse };
	syncRkaGiat: { payload: SyncRkaGiatPatchPayload; response: SyncGenericResponse };
	syncRkaGiatCapaian: { payload: SyncRkaGiatCapaianPatchPayload; response: SyncGenericResponse };
	syncRkaGiatOutput: { payload: SyncRkaGiatOutputPatchPayload; response: SyncGenericResponse };
	syncRkaGiatHasil: { payload: SyncRkaGiatHasilPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiat: { payload: SyncRkaSubGiatPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatDana: { payload: SyncRkaSubGiatDanaPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatLabel: { payload: SyncRkaSubGiatLabelPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatLokasi: { payload: SyncRkaSubGiatLokasiPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatOutput: { payload: SyncRkaSubGiatOutputPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatTag: { payload: SyncRkaSubGiatTagPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatRinci: { payload: SyncRkaSubGiatRinciPatchPayload; response: SyncGenericResponse };
	syncRkaSubGiatRinciKel: {
		payload: SyncRkaSubGiatRinciKelPatchPayload;
		response: SyncGenericResponse;
	};
	syncRkaSubGiatRinciKet: {
		payload: SyncRkaSubGiatRinciKetPatchPayload;
		response: SyncGenericResponse;
	};
	syncRkaPendapatan: { payload: SyncRkaPendapatanPatchPayload; response: SyncGenericResponse };
	syncRkaPembiayaan: { payload: SyncRkaPembiayaanPatchPayload; response: SyncGenericResponse };
};

export const syncPerencanaanUrls: TypeSyncApiUrls<TypesSyncPerencanaan> = {
	syncSkpd: { method: 'PATCH', url: 'sipd-sync/umum/skpd' },
	syncDaerah: { method: 'PATCH', url: 'sipd-sync/umum/daerah' },
	syncJadwal: { method: 'PATCH', url: 'sipd-sync/jadwal' },

	syncAkun: { method: 'PATCH', url: 'sipd-sync/perencanaan/akun' },
	syncMapAkunTahun: { method: 'PATCH', url: 'sipd-sync/perencanaan/akun/tahun' },
	syncSatuan: { method: 'PATCH', url: 'sipd-sync/perencanaan/satuan' },
	syncSumberDana: { method: 'PATCH', url: 'sipd-sync/perencanaan/sumber-dana' },
	syncMapSumberDanaTahun: { method: 'PATCH', url: 'sipd-sync/perencanaan/sumber-dana/tahun' },
	syncStandarHarga: { method: 'PATCH', url: 'sipd-sync/perencanaan/standar-harga' },
	syncMapStandarHargaAkun: { method: 'PATCH', url: 'sipd-sync/perencanaan/standar-harga/akun' },
	syncTahapan: { method: 'PATCH', url: 'sipd-sync/perencanaan/tahapan' },
	syncRkaSkpd: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/skpd' },
	syncRkaGiat: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/kegiatan' },
	syncRkaGiatCapaian: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/kegiatan/capaian' },
	syncRkaGiatOutput: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/kegiatan/output' },
	syncRkaGiatHasil: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/kegiatan/hasil' },
	syncRkaSubGiat: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan' },
	syncRkaSubGiatDana: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/dana' },
	syncRkaSubGiatLabel: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/label' },
	syncRkaSubGiatLokasi: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/lokasi' },
	syncRkaSubGiatOutput: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/output' },
	syncRkaSubGiatTag: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/tag' },
	syncRkaSubGiatRinci: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/sub-kegiatan/rinci' },
	syncRkaSubGiatRinciKel: {
		method: 'PATCH',
		url: 'sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel'
	},
	syncRkaSubGiatRinciKet: {
		method: 'PATCH',
		url: 'sipd-sync/perencanaan/rka/sub-kegiatan/rinci-ket'
	},
	syncRkaPendapatan: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/pendapatan' },
	syncRkaPembiayaan: { method: 'PATCH', url: 'sipd-sync/perencanaan/rka/pembiayaan' }
};
