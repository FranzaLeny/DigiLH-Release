import { UUID_REGEX } from '@core/constants/uuid';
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
route.post(`/:id{${UUID_REGEX}}/lock`, ...lockSuratMasukHandler);
route.delete(`/:id{${UUID_REGEX}}/lock`, ...unlockSuratMasukHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getSuratMasukByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifySuratMasukHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeSuratMasukHandler);
route.get('/', ...getSuratMasukListHandler);
route.get('/count', ...getSuratMasukCountHandler);
route.post('/', ...createSuratMasukHandler);

export const suratMasukRoutes = route;
