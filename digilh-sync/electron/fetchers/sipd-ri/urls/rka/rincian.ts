import type {
	AddKetRinciBlSubGiatSipdPayload,
	AddKetRinciBlSubGiatSipdResponse,
	ListKetRinciBlSubGiatByIdListSipdPayload,
	ListKetRinciBlSubGiatByIdListSipdResponse,
	ListKetRinciBlSubGiatBySblSipdPayload,
	ListKetRinciBlSubGiatBySblSipdResponse,
	ListKetRinciBlSubGiatByTahunDaerahSipdResponse
} from '@shared/types/sipd-perencanaan/rka/rincian/ket-rinci-bl-sub-giat';
import type {
	DeleteRinciBlSubGiatSipdPayload,
	DeleteRinciBlSubGiatSipdResponse,
	ListByDaerahTahunPayload,
	ListRinciBlSubGiatBySkpdSipdPayload,
	ListRinciBlSubGiatBySkpdSipdResponse,
	ListRinciBlSubGiatBySubBlSipdPayload,
	ListRinciBlSubGiatBySubBlSipdResponse,
	ListRinciBlSubGiatByTahunDaerahSipdResponse,
	RinciBlSubGiatSipdPayload,
	RinciBlSubGiatSipdResponse
} from '@shared/types/sipd-perencanaan/rka/rincian/rinci-bl-sub-giat';
import type {
	ListSubsRinciBlSubGiatByIdListSipdPayload,
	ListSubsRinciBlSubGiatByIdListSipdResponse,
	ListSubsRinciBlSubGiatByIdSblSipdPayload,
	ListSubsRinciBlSubGiatByIdSblSipdResponse,
	ListSubsRinciBlSubGiatByTahunDaerahSipdResponse,
	ListSubsRinciBlSubGiatSipdPayload,
	ListSubsRinciBlSubGiatSipdResponse,
	SubsRinciBlSubGiatSipdPayload,
	SubsRinciBlSubGiatSipdResponse
} from '@shared/types/sipd-perencanaan/rka/rincian/subs-rinci-bl-sub-giat';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listRinciBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListRinciBlSubGiatByTahunDaerahSipdResponse;
	};
	listSubsRinciBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListSubsRinciBlSubGiatByTahunDaerahSipdResponse;
	};
	listKetRinciBlSubGiatByTahunDaerah: {
		payload: ListByDaerahTahunPayload;
		response: ListKetRinciBlSubGiatByTahunDaerahSipdResponse;
	};

	listRinciBlSubGiatBySbl: {
		payload: ListRinciBlSubGiatBySubBlSipdPayload;
		response: ListRinciBlSubGiatBySubBlSipdResponse;
	};
	// Rincian
	listRinciBlSubGiatBySkpd: {
		payload: ListRinciBlSubGiatBySkpdSipdPayload;
		response: ListRinciBlSubGiatBySkpdSipdResponse;
	};

	listSubsRinciBlSubGiat: {
		payload: ListSubsRinciBlSubGiatSipdPayload;
		response: ListSubsRinciBlSubGiatSipdResponse;
	};
	viewRinciBlSubGiat: { payload: RinciBlSubGiatSipdPayload; response: RinciBlSubGiatSipdResponse };
	deleteRinciBlSubGiat: {
		payload: DeleteRinciBlSubGiatSipdPayload;
		response: DeleteRinciBlSubGiatSipdResponse;
	};
	// Subs Rinci Sub Bl
	listSubsRinciBlSubGiatByIdSbl: {
		payload: ListSubsRinciBlSubGiatByIdSblSipdPayload;
		response: ListSubsRinciBlSubGiatByIdSblSipdResponse;
	};
	viewSubsRinciBlSubGiat: {
		payload: SubsRinciBlSubGiatSipdPayload;
		response: SubsRinciBlSubGiatSipdResponse;
	};
	listSubsRinciBlSubGiatByIdList: {
		payload: ListSubsRinciBlSubGiatByIdListSipdPayload;
		response: ListSubsRinciBlSubGiatByIdListSipdResponse;
	};
	// Ket Rinci Sub Bl
	listKetRinciBlSubGiatBySbl: {
		payload: ListKetRinciBlSubGiatBySblSipdPayload;
		response: ListKetRinciBlSubGiatBySblSipdResponse;
	};

	listKetRinciBlSubGiatByIdList: {
		payload: ListKetRinciBlSubGiatByIdListSipdPayload;
		response: ListKetRinciBlSubGiatByIdListSipdResponse;
	};
	addKetRinciBlSubGiat: {
		payload: AddKetRinciBlSubGiatSipdPayload;
		response: AddKetRinciBlSubGiatSipdResponse;
	};
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	listRinciBlSubGiatByTahunDaerah: {
		// url: '/api/renja/rekap/rekap_banding_apbd',
		url: '/api/renja/rinci_sub_bl/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	},
	listSubsRinciBlSubGiatByTahunDaerah: {
		url: '/api/renja/subs_sub_bl/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	},
	listKetRinciBlSubGiatByTahunDaerah: {
		url: '/api/renja/ket_sub_bl/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { tahun, id_daerah }
	},
	listRinciBlSubGiatBySbl: {
		url: '/api/renja/rinci_sub_bl/get_by_id_sub_bl',
		formFields: {
			id_daerah: true,
			tahun: true,
			id_sub_bl: true,
			is_anggaran: true,
			id_unit: true,
			id_jadwal: true
		},
		defaultPayload: { id_daerah, tahun }
	},

	listRinciBlSubGiatBySkpd: {
		url: '/api/renja/rinci_sub_bl/list_by_id_skpd',
		formFields: { id_daerah: true, tahun: true, id_skpd: true },
		defaultPayload: { id_daerah, tahun, id_skpd }
	},

	viewRinciBlSubGiat: {
		url: '/api/renja/rinci_sub_bl/view',
		formFields: { id_daerah: true, tahun: true, id_sub_bl: true, id_rinci_sub_bl: true },
		defaultPayload: { id_daerah, tahun },
		urlParamKeys: ['id_rinci_sub_bl']
	},
	deleteRinciBlSubGiat: {
		url: '/api/renja/rinci_sub_bl/hapus_rincian',
		formFields: {
			id_daerah: true,
			tahun: true,
			aktivitas: true,
			kunci_bl_rinci: true,
			id_rinci_sub_bl: true,
			id_daerah_log: true,
			id_user_log: true
		},
		defaultPayload: { id_daerah, tahun, aktivitas: 'delete', kunci_bl_rinci: 3 }
	},
	// Subs Rinci Sub Bl

	listSubsRinciBlSubGiatByIdSbl: {
		url: '/api/renja/subs_sub_bl/find_by_id_sub_bl',
		formFields: { id_daerah: true, tahun: true, is_paket: true, id_subs_sub_bl: true },
		defaultPayload: { id_daerah, tahun, is_paket: 2 }
	},
	listSubsRinciBlSubGiat: {
		url: '/api/renja/subs_sub_bl/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	},
	listSubsRinciBlSubGiatByIdList: {
		url: '/api/renja/subs_sub_bl/find_by_id_list',
		formFields: { id_daerah: true, tahun: true, __id_subs_sub_bl_list: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun }
	},
	viewSubsRinciBlSubGiat: {
		url: '/api/renja/subs_sub_bl/view',
		formFields: { id_daerah: true, tahun: true, id_subs_sub_bl: true, id_sub_bl: true },
		defaultPayload: { id_daerah, tahun },
		urlParamKeys: ['id_subs_sub_bl']
	},
	// Ket Rinci Sub Bl
	listKetRinciBlSubGiatBySbl: {
		url: '/api/renja/ket_sub_bl/find',
		formFields: {
			id_daerah: true,
			tahun: true,
			kondisi_rincian: true,
			id_sub_giat: true,
			length: true,
			id_unit: true
		},
		defaultPayload: {
			tahun,
			id_daerah,
			id_unit: id_skpd,
			id_sub_giat: 18497,
			kondisi_rincian: true,
			length: 100000
		}
	},

	listKetRinciBlSubGiatByIdList: {
		url: '/api/renja/ket_sub_bl/find_by_id_list',
		formFields: { id_daerah: true, tahun: true, __id_ket_sub_bl_list: true, is_anggaran: true },
		defaultPayload: { tahun, id_daerah }
	},
	addKetRinciBlSubGiat: {
		url: '/api/renja/ket_sub_bl/add',
		formFields: {
			id_bl: true,
			id_daerah: true,
			id_daerah_log: true,
			id_giat: true,
			id_program: true,
			id_skpd: true,
			id_sub_bl: true,
			id_sub_giat: true,
			id_sub_skpd: true,
			id_unit: true,
			id_user_log: true,
			ket_bl_teks: true,
			nama_daerah: true,
			nama_giat: true,
			nama_program: true,
			nama_skpd: true,
			nama_sub_giat: true,
			nama_sub_skpd: true,
			nama_unit: true,
			tahun: true
		},
		defaultPayload: { id_daerah }
	}
};
