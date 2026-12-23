import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createTahapanHandler,
	getTahapanByIdHandler,
	getTahapanCountHandler,
	getTahapanListHandler,
	modifyTahapanHandler,
	removeTahapanHandler
} from './tahapan.controller';

const route = factory.createApp();

route.get('/', ...getTahapanListHandler);
route.get('/count', ...getTahapanCountHandler);
route.post('/', ...createTahapanHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getTahapanByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyTahapanHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeTahapanHandler);

export const prncTahapanRoutes = route;
