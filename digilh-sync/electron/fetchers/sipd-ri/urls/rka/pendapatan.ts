import type {
	ListPendapatanByUnitSipdPayload,
	ListPendapatanByUnitSipdResponse,
	ListPendapatanSkpdSipdPayload,
	ListPendapatanSkpdSipdResponse
} from '@shared/types/sipd-perencanaan/rka/pendapatan';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypePostSipdUrls } from '../types';

const { id_daerah, id_skpd, tahun } = getAppConfig();

export type TypesPost = {
	listPendapatan: {
		payload: ListPendapatanSkpdSipdPayload;
		response: ListPendapatanSkpdSipdResponse;
	};
	listPendapatanByUnit: {
		payload: ListPendapatanByUnitSipdPayload;
		response: ListPendapatanByUnitSipdResponse;
	};
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	listPendapatan: {
		url: '/api/renja/pendapatan/list_skpd',
		formFields: {
			id_daerah: true,
			id_unit: true,
			model: true,
			length: true,
			start: true,
			tahun: true,
			'order[0][column]': true,
			'order[0][dir]': true,
			'search[value]': true
		},
		defaultPayload: {
			id_daerah,
			id_unit: id_skpd,
			model: 'skpd',
			length: 100000,
			start: 0,
			tahun,
			'order[0][column]': 0,
			'order[0][dir]': ''
		}
	},
	listPendapatanByUnit: {
		url: '/api/renja/pendapatan/listByIdUnit',
		formFields: { id_daerah: true, tahun: true, id_unit: true },
		defaultPayload: { id_daerah, tahun, id_unit: id_skpd }
	}
};
