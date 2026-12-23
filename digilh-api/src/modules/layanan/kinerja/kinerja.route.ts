import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createKinerjaHandler,
	getKinerjaDetailHandler,
	getKinerjaListHandler,
	modifyKinerjaHandler,
	removeKinerjaHandler
} from './kinerja.controller';

const route = factory.createApp();

route.get('/', ...getKinerjaListHandler);
route.post('/', ...createKinerjaHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getKinerjaDetailHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyKinerjaHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeKinerjaHandler);

export const kinerjaRoutes = route;
