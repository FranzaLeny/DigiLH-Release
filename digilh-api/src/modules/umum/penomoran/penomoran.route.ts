import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createJenisNaskahHandler,
	deleteJenisNaskahHandler,
	getJenisNaskahByIdHandler,
	getJenisNaskahListHandler,
	updateJenisNaskahHandler
} from './jenis-naskah.controller';
import {
	copyPenomoranToNextYearHandler,
	createPenomoranHandler,
	getPenomoranByIdHandler,
	getPenomoranCountHandler,
	getPenomoranListHandler,
	modifyPenomoranHandler,
	removePenomoranHandler
} from './penomoran.controller';

const route = factory.createApp();

route.get('/', ...getPenomoranListHandler);
route.post('/', ...createPenomoranHandler);
route.post('/salin-tahun', ...copyPenomoranToNextYearHandler);
route.get('/count', ...getPenomoranCountHandler);

route.get('/jenis-naskah', ...getJenisNaskahListHandler);
route.post('/jenis-naskah', ...createJenisNaskahHandler);
route.get(`/jenis-naskah/:id{${UUID_V7_REGEX}}`, ...getJenisNaskahByIdHandler);
route.patch(`/jenis-naskah/:id{${UUID_V7_REGEX}}`, ...updateJenisNaskahHandler);
route.delete(`/jenis-naskah/:id{${UUID_V7_REGEX}}`, ...deleteJenisNaskahHandler);

route.get(`/:id{${UUID_V7_REGEX}}`, ...getPenomoranByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyPenomoranHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removePenomoranHandler);

export const penomoranRoutes = route;
