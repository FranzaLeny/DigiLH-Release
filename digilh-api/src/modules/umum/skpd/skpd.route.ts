import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSkpdHandler,
	getSkpdByIdHandler,
	getSkpdCountHandler,
	getSkpdDefaultHandler,
	getSkpdListHandler,
	getSkpdPrerequisitesHandler,
	modifySkpdHandler,
	removeSkpdHandler
} from './skpd.controller';

const route = factory.createApp();

route.get('/default', ...getSkpdDefaultHandler);
route.get('/count', ...getSkpdCountHandler);
route.get('/', ...getSkpdListHandler);
route.post('/', ...createSkpdHandler);
route.get(`/:id{${UUID_V7_REGEX}}/prerequisites`, ...getSkpdPrerequisitesHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSkpdByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySkpdHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSkpdHandler);

export const skpdRoutes = route;
