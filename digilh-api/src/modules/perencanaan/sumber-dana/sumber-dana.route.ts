import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSumberDanaHandler,
	getSumberDanaByIdHandler,
	getSumberDanaCountHandler,
	getSumberDanaListHandler,
	modifySumberDanaHandler,
	removeSumberDanaHandler
} from './sumber-dana.controller';

const route = factory.createApp();

route.get('/', ...getSumberDanaListHandler);
route.get('/count', ...getSumberDanaCountHandler);
route.post('/', ...createSumberDanaHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSumberDanaByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySumberDanaHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSumberDanaHandler);

export const sumberDanaRoutes = route;
