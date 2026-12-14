import type {
	LaporanRkaPerubahanRekapBlSipdPayload,
	LaporanRkaPerubahanRekapBlSipdResponse,
	LaporanRkaRekapBlSipdPayload,
	LaporanRkaRekapBlSipdResponse
} from '@shared/types/sipd-perencanaan/rka/laporan/rekap-bl';
import type {
	LaporanRkaPendapatanSipdPayload,
	LaporanRkaPendapatanSipdResponse,
	LaporanRkaPerubahanPendapatanSipdPayload,
	LaporanRkaPerubahanPendapatanSipdResponse
} from '@shared/types/sipd-perencanaan/rka/laporan/rekap-pendapatan';
import type {
	LaporanRkaListRinciBlSubGiatSipdPayload,
	LaporanRkaListRinciBlSubGiatSipdResponse,
	LaporanRkaPerubahanListRinciBlSubGiatSipdPayload,
	LaporanRkaPerubahanListRinciBlSubGiatSipdResponse
} from '@shared/types/sipd-perencanaan/rka/laporan/rincian';
import type {
	LaporanRkaPerubahanSkpdSipdPayload,
	LaporanRkaPerubahanSkpdSipdResponse,
	LaporanRkaSkpdSipdPayload,
	LaporanRkaSkpdSipdResponse
} from '@shared/types/sipd-perencanaan/rka/laporan/skpd';
import type {
	LaporanRkaPerubahanSubGiatSipdPayload,
	LaporanRkaPerubahanSubGiatSipdResponse,
	LaporanRkaSubGiatSipdPayload,
	LaporanRkaSubGiatSipdResponse
} from '@shared/types/sipd-perencanaan/rka/laporan/sub-kegiatan';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	// LAPORAN RKA
	laporanRkaSkpd: { payload: LaporanRkaSkpdSipdPayload; response: LaporanRkaSkpdSipdResponse };
	laporanRkaPendapatan: {
		payload: LaporanRkaPendapatanSipdPayload;
		response: LaporanRkaPendapatanSipdResponse;
	};
	laporanRkaRekapBelanja: {
		payload: LaporanRkaRekapBlSipdPayload;
		response: LaporanRkaRekapBlSipdResponse;
	};
	laporanRkaSubGiat: {
		payload: LaporanRkaSubGiatSipdPayload;
		response: LaporanRkaSubGiatSipdResponse;
	};
	laporanRkaListRinciBlSubGiat: {
		payload: LaporanRkaListRinciBlSubGiatSipdPayload;
		response: LaporanRkaListRinciBlSubGiatSipdResponse;
	};

	// Laporan Perubahan
	laporanRkaPerubahanSkpd: {
		payload: LaporanRkaPerubahanSkpdSipdPayload;
		response: LaporanRkaPerubahanSkpdSipdResponse;
	};
	laporanRkaPerubahanPendapatan: {
		payload: LaporanRkaPerubahanPendapatanSipdPayload;
		response: LaporanRkaPerubahanPendapatanSipdResponse;
	};
	laporanRkaPerubahanRekapBl: {
		payload: LaporanRkaPerubahanRekapBlSipdPayload;
		response: LaporanRkaPerubahanRekapBlSipdResponse;
	};
	laporanRkaPerubahanSubGiat: {
		payload: LaporanRkaPerubahanSubGiatSipdPayload;
		response: LaporanRkaPerubahanSubGiatSipdResponse;
	};
	laporanRkaPerubahanListRinciBlSubGiat: {
		payload: LaporanRkaPerubahanListRinciBlSubGiatSipdPayload;
		response: LaporanRkaPerubahanListRinciBlSubGiatSipdResponse;
	};
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	laporanRkaSkpd: {
		url: '/api/renja/laporan/rkaBelanjaSkpd',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_skpd: true,
			id_sub_skpd: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaPendapatan: {
		url: '/api/renja/laporan/rkaPendapatanSkpd',
		formFields: { tahun: true, id_daerah: true, id_skpd: true, id_jadwal: true },
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaRekapBelanja: {
		url: '/api/renja/laporan/rkaRekapitulasiBelanjaSkpd',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_skpd: true,
			id_sub_skpd: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaSubGiat: {
		url: '/api/renja/renja_laporan/listDataLampiranRKA',
		formFields: {
			tahun: true,
			id_daerah: true,
			is_prop: true,
			id_sub_bl: true,
			id_sub_giat: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { tahun, id_daerah, is_prop: 0, id_sub_giat: 18508 }
	},
	laporanRkaListRinciBlSubGiat: {
		url: '/api/renja/renja_laporan/listDataRincianBelanjaSubKegiatan',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_unit: true,
			id_sub_skpd: true,
			id_sub_bl: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { tahun, id_daerah, id_unit: id_skpd, id_sub_skpd: id_skpd }
	},

	// Laporan Perubahan RKA
	laporanRkaPerubahanSkpd: {
		url: '/api/renja/laporan/rkaBelanjaSkpdPergeseran',
		formFields: { tahun: true, id_daerah: true, id_skpd: true, id_sub_skpd: true },
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaPerubahanPendapatan: {
		url: '/api/renja/laporan/rkaPendapatanSkpdPergeseran',
		formFields: { tahun: true, id_daerah: true, id_skpd: true, id_sub_skpd: true },
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaPerubahanRekapBl: {
		url: '/api/renja/laporan/rkaRekapitulasiBelanjaSkpdPergeseran',
		formFields: { tahun: true, id_daerah: true, id_skpd: true, id_sub_skpd: true },
		defaultPayload: { tahun, id_daerah, id_skpd }
	},
	laporanRkaPerubahanSubGiat: {
		url: '/api/renja/renja_laporan/listDataLampiranRKAPergeseran',
		formFields: {
			tahun: true,
			id_daerah: true,
			is_prop: true,
			id_sub_bl: true,
			id_sub_giat: true,
			is_anggaran: true,
			id_jadwal: true
		},
		defaultPayload: { tahun, id_daerah }
	},
	laporanRkaPerubahanListRinciBlSubGiat: {
		url: '/api/renja/renja_laporan/listDataRincianBelanjaSubKegiatanPergeseran',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_unit: true,
			id_sub_skpd: true,
			id_sub_bl: true,
			is_anggaran: true
		},
		defaultPayload: { tahun, id_daerah }
	}
};
