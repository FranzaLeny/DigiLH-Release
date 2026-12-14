import type {
	BlGiatByTahunDaerahSipdResponse,
	BlGiatSipdPayload,
	BlGiatSipdResponse,
	ListByDaerahTahunPayload
} from '@shared/types/sipd-perencanaan/rka/kegiatan/bl-giat';
import type {
	ListCapaianBlGiatByGiatSipdPayload,
	ListCapaianBlGiatByGiatSipdResponse,
	ListCapaianBlGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/kegiatan/capaian-bl-giat';
import type {
	ListHasilBlGiatByGiatSipdPayload,
	ListHasilBlGiatByGiatSipdResponse,
	ListHasilBlGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/kegiatan/hasil-bl-giat';
import type {
	ListOutputBlGiatByGiatSipdPayload,
	ListOutputBlGiatByGiatSipdResponse,
	ListOutputBlGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/kegiatan/output-bl-giat';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listBlGiatByDaerahTahun: {
		payload: ListByDaerahTahunPayload;
		response: BlGiatByTahunDaerahSipdResponse;
	};
	viewBlGiat: { payload: BlGiatSipdPayload; response: BlGiatSipdResponse };
	listCapaianBlGiatByGiat: {
		payload: ListCapaianBlGiatByGiatSipdPayload;
		response: ListCapaianBlGiatByGiatSipdResponse;
	};
	listCapaianBlGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListCapaianBlGiatByTahunDaerahSipdResponse;
	};
	listOutputBlGiatByGiat: {
		payload: ListOutputBlGiatByGiatSipdPayload;
		response: ListOutputBlGiatByGiatSipdResponse;
	};
	listOutputBlGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListOutputBlGiatByTahunDaerahSipdResponse;
	};

	listHasilBlGiatByGiat: {
		payload: ListHasilBlGiatByGiatSipdPayload;
		response: ListHasilBlGiatByGiatSipdResponse;
	};
	listHasilBlGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListHasilBlGiatByTahunDaerahSipdResponse;
	};
	// listLabelProvBlGiatByTahunDaerah: {
	// 	payload: ListLabelBlGiatDaerahSipdPayload;
	// 	response: ListLabelBlGiatDaerahSipdResponse;
	// };
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	listBlGiatByDaerahTahun: {
		url: '/api/renja/bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	viewBlGiat: {
		url: '/api/renja/bl/load_data',
		formFields: {
			id_daerah: true,
			id_giat: true,
			id_program: true,
			id_skpd: true,
			id_sub_skpd: true,
			id_unit: true,
			tahun: true
		},
		defaultPayload: { id_daerah, tahun, id_skpd, id_unit: id_skpd }
	},

	listCapaianBlGiatByGiat: {
		url: '/api/renja/capaian_bl/load_data',
		formFields: {
			id_daerah: true,
			id_giat: true,
			id_program: true,
			id_skpd: true,
			id_sub_skpd: true,
			id_unit: true,
			tahun: true
		},
		defaultPayload: { id_daerah, tahun }
	},
	listCapaianBlGiatByTahunDaerah: {
		url: '/api/renja/capaian_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listOutputBlGiatByGiat: {
		url: '/api/renja/output_giat/load_data',
		formFields: {
			id_daerah: true,
			id_giat: true,
			id_program: true,
			id_skpd: true,
			id_sub_skpd: true,
			id_unit: true,
			tahun: true
		},
		defaultPayload: { id_daerah, tahun }
	},
	listOutputBlGiatByTahunDaerah: {
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		url: '/api/renja/output_giat/list',
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},

	listHasilBlGiatByGiat: {
		url: '/api/renja/hasil_bl/load_data',
		formFields: {
			id_daerah: true,
			id_giat: true,
			id_program: true,
			id_skpd: true,
			id_sub_skpd: true,
			id_unit: true,
			tahun: true
		},
		defaultPayload: { id_daerah, tahun }
	},
	listHasilBlGiatByTahunDaerah: {
		url: '/api/renja/hasil_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	}
	// listLabelProvBlGiatByTahunDaerah: {
	// 	url: '/api/master/label_prov/list',
	// 	formFields: { id_daerah: true, tahun: true, start: true, length: true },
	// 	defaultPayload: { id_daerah: ID_DAERAH, start: 0, length: 1000, tahun: TAHUN }
	// }
};
