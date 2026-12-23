import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	assignNotaDinasPdRegisterNumberHandler,
	createNotaDinasPdHandler,
	generateNotaDinasDariPdHandler,
	getNotaDinasPdByIdHandler,
	getNotaDinasPdCountHandler,
	getNotaDinasPdListHandler,
	getOpsiPenomoranNotaDinasHandler,
	modifyNotaDinasPdHandler,
	removeNotaDinasPdHandler,
	revokeNotaDinasPdRegisterNumberHandler
} from './nota-dinas-pd.controller';

const route = factory.createApp();

route.get('/', ...getNotaDinasPdListHandler);
route.get('/count', ...getNotaDinasPdCountHandler);
route.get('/opsi-penomoran', ...getOpsiPenomoranNotaDinasHandler);
route.post('/generate-dari-pd', ...generateNotaDinasDariPdHandler);
route.post(`/:id{${UUID_V7_REGEX}}/register-number`, ...assignNotaDinasPdRegisterNumberHandler);
route.delete(`/:id{${UUID_V7_REGEX}}/register-number`, ...revokeNotaDinasPdRegisterNumberHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getNotaDinasPdByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyNotaDinasPdHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeNotaDinasPdHandler);
route.post('/', ...createNotaDinasPdHandler);

export const notaDinasPdRoutes = route;
