import { UUID_REGEX } from '@core/constants/uuid';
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
route.get(`/:id{${UUID_REGEX}}`, ...getKinerjaDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyKinerjaHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeKinerjaHandler);

export const kinerjaRoutes = route;
