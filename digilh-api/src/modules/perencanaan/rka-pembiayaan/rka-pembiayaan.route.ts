import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaPembiayaanHandler,
	getRkaPembiayaanByIdHandler,
	getRkaPembiayaanListHandler,
	modifyRkaPembiayaanHandler,
	removeRkaPembiayaanHandler
} from './rka-pembiayaan.controller';

const route = factory.createApp();

route.get('/', ...getRkaPembiayaanListHandler);
route.post('/', ...createRkaPembiayaanHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaPembiayaanByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaPembiayaanHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaPembiayaanHandler);

export const prncRkaPembiayaanRoutes = route;
