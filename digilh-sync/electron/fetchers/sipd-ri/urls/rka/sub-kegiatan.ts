import type { ListByDaerahTahunPayload } from '@shared/types/sipd-perencanaan/rka/kegiatan/bl-giat';
import type {
	BlSubGiatBySkpdSipdPayload,
	BlSubGiatBySkpdSipdResponse,
	BlSubGiatSipdPayload,
	BlSubGiatSipdResponse,
	ListBlSubGiatBySubSkpdSipdPayload,
	ListBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/bl-sub-giat';
import type {
	ListBlSubGiatAktifSipdPayload,
	ListBlSubGiatAktifSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/bl-sub-giat-aktif';
import type {
	ListDanaBlSubGiatBySubBlSipdPayload,
	ListDanaBlSubGiatBySubBlSipdResponse,
	ListDanaBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/dana-bl-sub-giat';
import type {
	ListLabelBlSubGiatBySubBlSipdPayload,
	ListLabelBlSubGiatBySubBlSipdResponse,
	ListLabelBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/label-bl-sub-giat';
import type {
	ListLokasiBlSubGiatBySubBlSipdPayload,
	ListLokasiBlSubGiatBySubBlSipdResponse,
	ListLokasiBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/lokasi-bl-sub-giat';
import type {
	ListOutputBlSubGiatBySubBlSipdPayload,
	ListOutputBlSubGiatBySubBlSipdResponse,
	ListOutputBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/output-bl-sub-giat';
import type {
	ListTagBlSubGiatBySubBlSipdPayload,
	ListTagBlSubGiatBySubBlSipdResponse,
	ListTagBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/sub-kegiatan/tag-bl-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listBlSubGiatBySubSkpd: {
		payload: ListBlSubGiatBySubSkpdSipdPayload;
		response: BlSubGiatSipdResponse;
	};
	listBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListBlSubGiatByTahunDaerahSipdResponse;
	};
	listBlSubGiatByTahunDaerahUnit: {
		payload: ListBlSubGiatAktifSipdPayload;
		response: ListBlSubGiatAktifSipdResponse;
	};
	blSubGiat: { payload: BlSubGiatSipdPayload; response: BlSubGiatSipdResponse };
	blSubGiatBySkpd: { payload: BlSubGiatBySkpdSipdPayload; response: BlSubGiatBySkpdSipdResponse };
	listDanaBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListDanaBlSubGiatByTahunDaerahSipdResponse;
	};
	listDanaBlSubGiatBySubBl: {
		payload: ListDanaBlSubGiatBySubBlSipdPayload;
		response: ListDanaBlSubGiatBySubBlSipdResponse;
	};
	listLabelBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListLabelBlSubGiatByTahunDaerahSipdResponse;
	};
	listLabelBlSubGiatBySubBl: {
		payload: ListLabelBlSubGiatBySubBlSipdPayload;
		response: ListLabelBlSubGiatBySubBlSipdResponse;
	};
	listLokasiBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListLokasiBlSubGiatByTahunDaerahSipdResponse;
	};
	listLokasiBlSubGiatBySubBl: {
		payload: ListLokasiBlSubGiatBySubBlSipdPayload;
		response: ListLokasiBlSubGiatBySubBlSipdResponse;
	};
	listOutputBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListOutputBlSubGiatByTahunDaerahSipdResponse;
	};
	listOutputBlSubGiatBySubBl: {
		payload: ListOutputBlSubGiatBySubBlSipdPayload;
		response: ListOutputBlSubGiatBySubBlSipdResponse;
	};
	listTagBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListTagBlSubGiatByTahunDaerahSipdResponse;
	};
	listTagBlSubGiatBySubBl: {
		payload: ListTagBlSubGiatBySubBlSipdPayload;
		response: ListTagBlSubGiatBySubBlSipdResponse;
	};
	// Rincian
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	listBlSubGiatBySubSkpd: {
		url: '/api/renja/sub_bl/list_by_sub_skpd',
		formFields: { id_daerah: true, tahun: true, id_sub_skpd: true, id_skpd: true },
		defaultPayload: { tahun, id_daerah, id_skpd, id_sub_skpd: id_skpd }
	},
	listBlSubGiatByTahunDaerah: {
		url: '/api/renja/sub_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: false },
		defaultPayload: { tahun, id_daerah, is_anggaran: 1 }
	},
	listBlSubGiatByTahunDaerahUnit: {
		url: '/api/renja/sub_bl/list_belanja_by_tahun_daerah_unit',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_unit: true,
			is_prop: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { id_daerah, tahun, id_unit: id_skpd, is_prop: 0 }
	},

	blSubGiat: {
		url: '/api/renja/sub_bl/view',
		formFields: {
			id_daerah: true,
			tahun: true,
			id_sub_bl: true,
			is_anggaran: true,
			id_unit: true,
			id_jadwal: true
		},
		defaultPayload: { id_daerah, tahun },
		urlParamKeys: ['id_sub_bl']
	},
	blSubGiatBySkpd: {
		url: '/api/renja/sub_bl/list',
		formFields: { id_daerah: true, tahun: true, id_skpd: true, id_unit: true },
		defaultPayload: { id_daerah, tahun, id_unit: id_skpd, id_skpd: id_skpd }
	},
	listDanaBlSubGiatByTahunDaerah: {
		url: '/api/renja/dana_sub_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listDanaBlSubGiatBySubBl: {
		url: '/api/renja/dana_sub_bl/get_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_jadwal: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun }
	},
	listLabelBlSubGiatByTahunDaerah: {
		url: '/api/renja/label_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listLabelBlSubGiatBySubBl: {
		url: '/api/renja/label_bl/get_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_jadwal: true },
		defaultPayload: { id_daerah, tahun }
	},
	listLokasiBlSubGiatByTahunDaerah: {
		url: '/api/renja/detil_lokasi_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listLokasiBlSubGiatBySubBl: {
		url: '/api/renja/detil_lokasi_bl/get_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_jadwal: true },
		defaultPayload: { id_daerah, tahun }
	},
	listOutputBlSubGiatByTahunDaerah: {
		url: '/api/renja/output_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listOutputBlSubGiatBySubBl: {
		url: '/api/renja/output_bl/get_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_jadwal: true },
		defaultPayload: { id_daerah, tahun }
	},
	listTagBlSubGiatByTahunDaerah: {
		url: '/api/renja/tag_bl/list',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listTagBlSubGiatBySubBl: {
		url: '/api/renja/tag_bl/get_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_jadwal: true },
		defaultPayload: { id_daerah, tahun }
	}
};
