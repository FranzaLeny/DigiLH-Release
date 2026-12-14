import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	assignSuratKeluarRegisterNumberHandler,
	createSuratKeluarHandler,
	getSuratKeluarAgendaHandler,
	getSuratKeluarByIdHandler,
	getSuratKeluarCountHandler,
	getSuratKeluarListHandler,
	modifySuratKeluarHandler,
	removeSuratKeluarHandler,
	revokeSuratKeluarRegisterNumberHandler
} from './surat-keluar.controller';

const route = factory.createApp();

route.get('/agenda', ...getSuratKeluarAgendaHandler);
route.post(`/:id{${UUID_REGEX}}/register-number`, ...assignSuratKeluarRegisterNumberHandler);
route.delete(`/:id{${UUID_REGEX}}/register-number`, ...revokeSuratKeluarRegisterNumberHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getSuratKeluarByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifySuratKeluarHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeSuratKeluarHandler);
route.get('/', ...getSuratKeluarListHandler);
route.get('/count', ...getSuratKeluarCountHandler);
route.post('/', ...createSuratKeluarHandler);

export const suratKeluarRoutes = route;
