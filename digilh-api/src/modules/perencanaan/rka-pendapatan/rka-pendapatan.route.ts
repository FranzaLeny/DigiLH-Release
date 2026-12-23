import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaPendapatanHandler,
	getRkaPendapatanByIdHandler,
	getRkaPendapatanListHandler,
	modifyRkaPendapatanHandler,
	removeRkaPendapatanHandler
} from './rka-pendapatan.controller';

const route = factory.createApp();

route.get('/', ...getRkaPendapatanListHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaPendapatanByIdHandler);
route.post('/', ...createRkaPendapatanHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaPendapatanHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaPendapatanHandler);

export const prncRkaPendapatanRoutes = route;
