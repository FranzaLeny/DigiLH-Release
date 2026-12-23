import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSubOrganisasiHandler,
	deleteSubOrganisasiHandler,
	getOrganisasiHandler,
	getSubOrganisasiDetailHandler,
	getSubOrganisasiListHandler,
	updateOrganisasiHandler,
	updateSubOrganisasiHandler
} from './organisasi.controller';

const route = factory.createApp();

// Organisasi (Profil Utama)
route.get('/', ...getOrganisasiHandler);
route.patch('/', ...updateOrganisasiHandler);

// Sub-Organisasi (Bidang / Bagian)
route.get('/sub-organisasi', ...getSubOrganisasiListHandler);
route.post('/sub-organisasi', ...createSubOrganisasiHandler);
route.get(`/sub-organisasi/:id{${UUID_V7_REGEX}}`, ...getSubOrganisasiDetailHandler);
route.patch(`/sub-organisasi/:id{${UUID_V7_REGEX}}`, ...updateSubOrganisasiHandler);
route.delete(`/sub-organisasi/:id{${UUID_V7_REGEX}}`, ...deleteSubOrganisasiHandler);

export const organisasiRoutes = route;
