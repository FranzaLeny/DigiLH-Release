import type {
	ListAkunSipdPayload,
	ListAkunSipdResponse
} from '@shared/types/sipd-perencanaan/master/akun';
import type {
	ListBidangUrusanSipdPayload,
	ListBidangUrusanSipdResponse
} from '@shared/types/sipd-perencanaan/master/bidang-urusan';
import type {
	ListSatuanSipdPayload,
	ListSatuanSipdResponse
} from '@shared/types/sipd-perencanaan/master/data/satuan';
import type {
	SkpdListAllSipdPayload,
	SkpdListAllSipdResponse,
	SkpdListSipdPayload,
	SkpdListSipdResponse,
	SkpdViewSipdPayload,
	SkpdViewSipdResponse
} from '@shared/types/sipd-perencanaan/master/data/skpd';
import type {
	ListTahapanSipdPayload,
	ListTahapanSipdResponse
} from '@shared/types/sipd-perencanaan/master/data/tahapan';
import type {
	ListAkunStandarHargaSipdPayload,
	ListAkunStandarHargaSipdResponse,
	ListStandarHargaByAkunSipdPayload,
	ListStandarHargaByAkunSipdResponse,
	ListStandarHargaByTipeAkunSipdPayload,
	ListStandarHargaByTipeAkunSipdResponse,
	ListStandarHargaSipdPayload,
	ListStandarHargaSipdResponse,
	StandarHargaExportExcelSipdPayload,
	StandarHargaExportExcelSipdResponse
} from '@shared/types/sipd-perencanaan/master/standar-harga';
import type {
	ListSumberDanaSipdPayload,
	ListSumberDanaSipdResponse
} from '@shared/types/sipd-perencanaan/master/sumber-dana';
import type {
	ListUrusanSipdPayload,
	ListUrusanSipdResponse
} from '@shared/types/sipd-perencanaan/master/urusan';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypeGetSipdUrls, TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listTahapan: { payload: ListTahapanSipdPayload; response: ListTahapanSipdResponse };
	listBidangUrusan: { payload: ListBidangUrusanSipdPayload; response: ListBidangUrusanSipdResponse };
	listUrusan: { payload: ListUrusanSipdPayload; response: ListUrusanSipdResponse };
	listNewSkpd: { payload: SkpdListSipdPayload; response: SkpdListSipdResponse };
	listSkpd: { payload: SkpdListSipdPayload; response: SkpdListSipdResponse };
	listAllSkpd: { payload: SkpdListAllSipdPayload; response: SkpdListAllSipdResponse };
	akun: { payload: ListAkunSipdPayload; response: ListAkunSipdResponse };
	listAkun: { payload: ListAkunSipdPayload; response: ListAkunSipdResponse };
	listSumberDana: { payload: ListSumberDanaSipdPayload; response: ListSumberDanaSipdResponse };
	listSatuan: { payload: ListSatuanSipdPayload; response: ListSatuanSipdResponse };
	listStandarHarga: { payload: ListStandarHargaSipdPayload; response: ListStandarHargaSipdResponse };
	listAkunStandarHarga: {
		payload: ListAkunStandarHargaSipdPayload;
		response: ListAkunStandarHargaSipdResponse;
	};
	listStandarHargaByTipeAkun: {
		payload: ListStandarHargaByTipeAkunSipdPayload;
		response: ListStandarHargaByTipeAkunSipdResponse;
	};
	listStandarHargaByAkun: {
		payload: ListStandarHargaByAkunSipdPayload;
		response: ListStandarHargaByAkunSipdResponse;
	};
	standarHargaExportExcel: {
		payload: StandarHargaExportExcelSipdPayload;
		response: StandarHargaExportExcelSipdResponse;
	};
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	//Master
	listTahapan: {
		url: '/api/master/tahapan/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	listUrusan: {
		url: '/api/master/urusan/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	listBidangUrusan: {
		url: '/api/master/bidang_urusan/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	akun: {
		url: '/api/master/akun/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true, deleted_data: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	listAkun: {
		url: '/api/master/akun/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true, deleted_data: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	listSumberDana: {
		url: '/api/master/sumber_dana/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true, deleted_data: true },
		defaultPayload: { id_daerah, tahun, length: 100, start: 0 }
	},
	listSatuan: {
		url: '/api/master/satuan/list',
		formFields: { length: true },
		defaultPayload: { length: 1000 }
	},
	listStandarHarga: {
		url: '/api/master/d_komponen/listAll', // '/api/master/d_komponen/listAll
		formFields: {
			id_daerah: true,
			tahun: true,
			length: true,
			start: true,
			kelompok: true,
			tipe: true
		},
		defaultPayload: { id_daerah, tahun, length: 10, start: 0, kelompok: 1, tipe: 'SSH' }
	},
	listAkunStandarHarga: {
		url: '/api/master/d_komponen/listRekening', // '/api/master/d_komponen/listAll
		formFields: {
			tahun: true,
			id_daerah: true,
			id_standar_harga: true,
			kode_standar_harga: true,
			kelompok: true
		},
		defaultPayload: { tahun, id_daerah }
	},
	listStandarHargaByTipeAkun: {
		url: '/api/master/d_komponen/list_komponen_for_akun',
		formFields: { tahun: true, id_daerah: true, tipe: true, id_akun: true },
		defaultPayload: { tahun, id_daerah, tipe: 'SSH' }
	},
	listStandarHargaByAkun: {
		url: '/api/master/d_komponen/find_komponen_for_akun',
		formFields: { tahun: true, id_daerah: true, 'search[value]': true, length: true },
		defaultPayload: { tahun, id_daerah, 'search[value]': '', length: 1000 }
	},
	standarHargaExportExcel: {
		url: '/api/master/d_komponen/export_excel',
		formFields: { tahun: true, id_daerah: true, kelompok: true, tipe: true },
		defaultPayload: { tahun, id_daerah, tipe: 'SSH', kelompok: 1 }
	},
	listSkpd: {
		url: '/api/master/skpd/list',
		formFields: { id_daerah: true, tahun: true, length: true, start: true, deleted_data: true },
		defaultPayload: { id_daerah, tahun, length: 100000, start: 0 }
	},
	listNewSkpd: {
		url: '/api/master/skpd/listNew',
		formFields: { id_daerah: true, tahun: true, length: true, start: true, deleted_data: true },
		defaultPayload: { id_daerah, tahun, length: 100000, start: 0 }
	},
	listAllSkpd: {
		url: '/api/master/skpd/listAll',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	}
};

export type TypesGet = {
	viewSkpd: { payload: SkpdViewSipdPayload; response: SkpdViewSipdResponse };
	// listSubRkpd: { payload: { tahun?: number }; response: ListSubRkpdSipdResponse };
	// listTahapanPlan: { payload: ListTahapanPlanSipdPayload; response: ListTahapanPlanSipdResponse };
};

export const getUrls: TypeGetSipdUrls<TypesGet> = {
	// https://sipd-ri.kemendagri.go.id/api/master/skpd/view/id_skpd/tahun/id_daerah
	viewSkpd: {
		url: '/api/master/skpd/view',
		// searchParamKeys: ['id_skpd', 'tahun', 'id_daerah'],
		urlParamKeys: ['id_skpd', 'tahun', 'id_daerah'],
		defaultPayload: { id_skpd, tahun, id_daerah }
	}
	// listSubRkpd: { url: '/api/master/sub_rkpd/listall', defaultPayload: {} },
	// listTahapanPlan: { url: '/api/master/tahapan/list/plan', defaultPayload: {} }
};
