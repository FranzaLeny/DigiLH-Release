import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createKopSuratHandler,
	getDefaultKopSuratHandler,
	getKopSuratByIdHandler,
	getKopSuratCountHandler,
	getKopSuratListHandler,
	modifyKopSuratHandler,
	removeKopSuratHandler
} from './kop-surat.controller';

const route = factory.createApp();

route.get('/', ...getKopSuratListHandler);
route.get('/count', ...getKopSuratCountHandler);
route.get('/default', ...getDefaultKopSuratHandler);
route.post('/', ...createKopSuratHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getKopSuratByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyKopSuratHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeKopSuratHandler);

export const kopSuratRoutes = route;
