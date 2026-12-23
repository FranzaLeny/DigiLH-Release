import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	assignSuratPengantarRegisterNumberHandler,
	createSuratPengantarHandler,
	getSuratPengantarAgendaHandler,
	getSuratPengantarByIdHandler,
	getSuratPengantarCountHandler,
	getSuratPengantarListHandler,
	modifySuratPengantarHandler,
	recordSuratPengantarTerimaHandler,
	removeSuratPengantarHandler,
	revokeSuratPengantarRegisterNumberHandler
} from './surat-pengantar.controller';

const route = factory.createApp();

route.get('/agenda', ...getSuratPengantarAgendaHandler);
route.get('/count', ...getSuratPengantarCountHandler);
route.post(`/:id{${UUID_V7_REGEX}}/register-number`, ...assignSuratPengantarRegisterNumberHandler);
route.delete(
	`/:id{${UUID_V7_REGEX}}/register-number`,
	...revokeSuratPengantarRegisterNumberHandler
);
route.patch(`/:id{${UUID_V7_REGEX}}/terima`, ...recordSuratPengantarTerimaHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSuratPengantarByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySuratPengantarHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSuratPengantarHandler);
route.get('/', ...getSuratPengantarListHandler);
route.post('/', ...createSuratPengantarHandler);

export const suratPengantarRoutes = route;
