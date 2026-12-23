import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createTitikPantauHandler,
	getTitikPantauDetailHandler,
	getTitikPantauListHandler,
	modifyTitikPantauHandler,
	removeTitikPantauHandler
} from './lab-titik-pantau.controller';

const route = factory.createApp();

route.get('/', ...getTitikPantauListHandler);
route.post('/', ...createTitikPantauHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getTitikPantauDetailHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyTitikPantauHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeTitikPantauHandler);

export const labTitikPantauRoutes = route;
