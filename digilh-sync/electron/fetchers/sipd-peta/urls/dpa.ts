import type {
	GetDpaSkpdSipdPetaPayload,
	GetJadwalPergeseranDpaSipdPetaPayload,
	GetRakBlSubGiatSipdPetaPayload,
	GetSpjFungsionalSipdPetaPayload,
	JadwalPergeseranDpa,
	ListRakSkpdSipdPetaPayload,
	ListSkpdSipdPetaPayload,
	RakBlSubGiatSipdPeta,
	ResponseGetBlSkpdPeta,
	ResponseRakSipdPeta,
	SkpdPeta,
	SpjFungsionalSipdPeta
} from '@shared/types/sipd-penatausahaan/dpa';

import type { TypeGetSipdUrls, TypePostSipdUrls } from './types';

export type TypesPost = { coba: { payload: { coba: string }; response: { coba: string } } };

export const postUrls: TypePostSipdUrls<TypesPost> = {
	coba: { url: '/xxxx', urlParamKeys: ['coba'], defaultPayload: { coba: 'coba' } }
};

export type TypesGet = {
	listSubGiatBySkpd: { payload: GetDpaSkpdSipdPetaPayload; response: ResponseGetBlSkpdPeta };
	listRakSkpd: { payload: ListRakSkpdSipdPetaPayload; response: ResponseRakSipdPeta[] };
	listSkpd: { payload: ListSkpdSipdPetaPayload; response: SkpdPeta[] };
	getSpjFungsional: { payload: GetSpjFungsionalSipdPetaPayload; response: SpjFungsionalSipdPeta };
	getRakBlSubGiat: { payload: GetRakBlSubGiatSipdPetaPayload; response: RakBlSubGiatSipdPeta[] };
	getJadwalPergeseranDpa: {
		payload: GetJadwalPergeseranDpaSipdPetaPayload;
		response: JadwalPergeseranDpa[];
	};
};

export const getUrls: TypeGetSipdUrls<TypesGet> = {
	listSubGiatBySkpd: {
		url: '/referensi/strict/dpa/penarikan/belanja/skpd',
		urlParamKeys: ['id_skpd']
	},
	listRakSkpd: {
		url: '/referensi/strict/dpa/penarikan/belanja',
		queryParamsKeys: ['page', 'limit'],
		defaultPayload: { page: 1, limit: 1000 }
	},
	listSkpd: { url: '/referensi/strict/skpd/list', urlParamKeys: ['id_daerah', 'tahun'] },
	getSpjFungsional: {
		url: '/pengeluaran/strict/lpj/adm-fungs',
		urlParamKeys: ['id_skpd'],
		queryParamsKeys: ['id_pegawai', 'bulan', 'type'],
		defaultPayload: { type: 'SKPD' }
	},
	getRakBlSubGiat: {
		url: '/referensi/strict/dpa/penarikan/belanja/sub-giat',
		queryParamsKeys: [
			'id_unit',
			'id_skpd',
			'id_bidang_urusan',
			'id_urusan',
			'id_sub_skpd',
			'id_giat',
			'id_sub_giat',
			'id_program'
		]
	},
	getJadwalPergeseranDpa: { url: '/referensi/strict/laporan/dpa/dpa/jadwal-pergeseran' }
};
