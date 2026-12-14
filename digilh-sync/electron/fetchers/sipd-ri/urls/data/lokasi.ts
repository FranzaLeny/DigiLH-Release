import type {
	ListKelurahanByKecamatanSipdPayload,
	ListKelurahanByKecamatanSipdResponse,
	ListLokasiByProvinsiSipdPayload,
	ListLokasiByProvinsiSipdResponse
} from '@shared/types/sipd-perencanaan/master/alamat/desa-kelurahan';
import type {
	ListKabKotaByProvSipdPayload,
	ListKabKotaByProvSipdResponse
} from '@shared/types/sipd-perencanaan/master/alamat/kabupaten-kota';
import type {
	ListKecamatanByKabKotaSipdPayload,
	ListKecamatanByKabKotaSipdResponse
} from '@shared/types/sipd-perencanaan/master/alamat/kecamatan';
import type {
	ListProvinsiSipdPayload,
	ListProvinsiSipdResponse
} from '@shared/types/sipd-perencanaan/master/alamat/provinsi';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, tahun } = getAppConfig();

export type TypesPost = {
	// LOKASI
	listLokasiByDaerah: {
		payload: { id_daerah: number; tahun: number };
		response: {
			status_code: number;
			status: boolean;
			message: string;
			data: {
				recordsTotal: number;
				recordsFiltered: number;
				data: { id_lokasi: number; nama_lokasi: string; id_daerah: number; nama_daerah: string }[];
			};
		};
	};
	listProvinsi: { payload: ListProvinsiSipdPayload; response: ListProvinsiSipdResponse };
	listLokasiByProvinsi: {
		payload: ListLokasiByProvinsiSipdPayload;
		response: ListLokasiByProvinsiSipdResponse;
	};
	listKabKotaByProv: {
		payload: ListKabKotaByProvSipdPayload;
		response: ListKabKotaByProvSipdResponse;
	};
	listKecamatanByKabKota: {
		payload: ListKecamatanByKabKotaSipdPayload;
		response: ListKecamatanByKabKotaSipdResponse;
	};
	listDesaKelurahanByKecamatan: {
		payload: ListKelurahanByKecamatanSipdPayload;
		response: ListKelurahanByKecamatanSipdResponse;
	};
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	// LOKASI
	listLokasiByDaerah: {
		url: 'api/master/daerah/lokasi',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { tahun, id_daerah }
	},
	listProvinsi: {
		url: '/api/master/provinsi/findlistpusat',
		formFields: { tipe: true },
		defaultPayload: { tipe: 'prov' }
	},
	listLokasiByProvinsi: {
		url: '/api/master/kelurahan/list_full_join_by_daerah',
		formFields: { tahun: true, id_daerah: true },
		defaultPayload: { tahun, id_daerah }
	},
	listKabKotaByProv: {
		url: '/api/master/kabkot/findlist',
		formFields: { tahun: true, id_daerah: true },
		defaultPayload: { tahun, id_daerah }
	},
	listKecamatanByKabKota: {
		url: '/api/master/kecamatan/list_by_kotkab_and_tahun',
		formFields: { id_kab_kota: true, tahun: true, length: true },
		defaultPayload: { tahun, length: 10000 }
	},
	listDesaKelurahanByKecamatan: {
		url: '/api/master/kelurahan/list_by_kecamatan_and_tahun',
		formFields: { id_camat: true, tahun: true, length: true },
		defaultPayload: { tahun, length: 10000 }
	}
};
