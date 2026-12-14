import type {
	ListBelanjaSkpdSipdPayload,
	ListBelanjaSkpdSipdResponse,
	ListSetupUnitSipdPayload,
	ListSetupUnitSipdResponse
} from '@shared/types/sipd-perencanaan/rka/bl-unit';
import type {
	JadwalAnggranCekAktifSipdPayload,
	JadwalAnggranCekAktifSipdResponse,
	ListJadwalAnggranSipdPayload,
	ListJadwalAnggranSipdResponse
} from '@shared/types/sipd-perencanaan/rka/jadwal';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	//Penganggaran
	listSetupUnit: { payload: ListSetupUnitSipdPayload; response: ListSetupUnitSipdResponse };
	listJadwalAnggaran: {
		payload: ListJadwalAnggranSipdPayload;
		response: ListJadwalAnggranSipdResponse;
	};
	jadwalAnggaranAktif: {
		payload: JadwalAnggranCekAktifSipdPayload;
		response: JadwalAnggranCekAktifSipdResponse;
	};
	listBelanjaSkpd: { payload: ListBelanjaSkpdSipdPayload; response: ListBelanjaSkpdSipdResponse };
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	// RKA
	// Penganggaran
	listSetupUnit: {
		url: '/api/renja/setup_unit/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	},
	listJadwalAnggaran: {
		url: '/api/jadwal/anggaran_jadwal/list',
		formFields: { id_daerah: true, tahun: true },
		defaultPayload: { id_daerah, tahun }
	},
	jadwalAnggaranAktif: {
		url: '/api/jadwal/anggaran_jadwal/cek_aktif',
		formFields: { id_daerah: true, tahun: true, is_anggaran: true },
		defaultPayload: { id_daerah, tahun, is_anggaran: 1 }
	},
	listBelanjaSkpd: {
		url: '/api/renja/sub_bl/list_skpd',
		formFields: {
			tahun: true,
			id_daerah: true,
			id_unit: true,
			id_level: true,
			search: true,
			limit: true,
			offset: true,
			is_anggaran: true,
			id_user: true
		},
		defaultPayload: {
			tahun,
			id_daerah,
			id_unit: id_skpd,
			id_level: 5,
			search: '',
			limit: 1000,
			offset: 0
		}
	}
};
