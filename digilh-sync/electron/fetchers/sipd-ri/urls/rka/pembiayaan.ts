import type {
	ListPembiayaanByUnitSipdPayload,
	ListPembiayaanByUnitSipdResponse,
	ListUnitPembiayaanSipdPayload,
	ListUnitPembiayaanSipdResponse,
	PembiayaanSipdPayload,
	PembiayaanSipdResponse
} from '@shared/types/sipd-perencanaan/rka/kegiatan/pembiayaan';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listUnitPembiayaan: {
		payload: ListUnitPembiayaanSipdPayload;
		response: ListUnitPembiayaanSipdResponse;
	};
	listPembiayaanByUnit: {
		payload: ListPembiayaanByUnitSipdPayload;
		response: ListPembiayaanByUnitSipdResponse;
	};
	pembiayaanView: { payload: PembiayaanSipdPayload; response: PembiayaanSipdResponse };
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	listUnitPembiayaan: {
		url: '/api/renja/pembiayaan/list_unit',
		formFields: { id_daerah: true, tahun: true, tipe_pembiayaan: true, model: true, id_unit: true },
		defaultPayload: {
			id_daerah,
			tahun,
			id_unit: id_skpd,
			tipe_pembiayaan: 'pengeluaran',
			model: 'skpd'
		}
	},
	listPembiayaanByUnit: {
		url: '/api/renja/pembiayaan/listByIdUnit',
		formFields: { id_daerah: true, tahun: true, tipe_pembiayaan: true, model: true, id_unit: true },
		defaultPayload: {
			id_daerah,
			tahun,
			id_unit: id_skpd,
			tipe_pembiayaan: 'pengeluaran',
			model: 'skpd'
		}
	},
	pembiayaanView: {
		url: '/api/renja/pembiayaan/view',
		formFields: { id_daerah: true, tahun: true, id_pembiayaan: true },
		defaultPayload: { id_daerah, tahun, id_pembiayaan: id_skpd }
	}
};
