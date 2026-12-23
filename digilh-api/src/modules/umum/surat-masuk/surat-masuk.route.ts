import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSuratMasukHandler,
	getSuratMasukAgendaHandler,
	getSuratMasukByIdHandler,
	getSuratMasukCountHandler,
	getSuratMasukListHandler,
	lockSuratMasukHandler,
	modifySuratMasukHandler,
	removeSuratMasukHandler,
	unlockSuratMasukHandler
} from './surat-masuk.controller';

const route = factory.createApp();

route.get('/agenda', ...getSuratMasukAgendaHandler);
route.post(`/:id{${UUID_V7_REGEX}}/lock`, ...lockSuratMasukHandler);
route.delete(`/:id{${UUID_V7_REGEX}}/lock`, ...unlockSuratMasukHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSuratMasukByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySuratMasukHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSuratMasukHandler);
route.get('/', ...getSuratMasukListHandler);
route.get('/count', ...getSuratMasukCountHandler);
route.post('/', ...createSuratMasukHandler);

export const suratMasukRoutes = route;
