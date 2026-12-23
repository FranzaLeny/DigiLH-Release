import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSatuanHandler,
	getSatuanByIdHandler,
	getSatuanCountHandler,
	getSatuanListHandler,
	modifySatuanHandler,
	removeSatuanHandler
} from './satuan.controller';

const route = factory.createApp();

route.get('/', ...getSatuanListHandler);
route.get('/count', ...getSatuanCountHandler);
route.post('/', ...createSatuanHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSatuanByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySatuanHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSatuanHandler);

export const satuanRoutes = route;
