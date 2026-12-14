import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSkpdHandler,
	getSkpdByIdHandler,
	getSkpdCountHandler,
	getSkpdDefaultHandler,
	getSkpdListHandler,
	modifySkpdHandler,
	removeSkpdHandler
} from './skpd.controller';

const route = factory.createApp();

route.get('/default', ...getSkpdDefaultHandler);
route.get('/count', ...getSkpdCountHandler);
route.get('/', ...getSkpdListHandler);
route.post('/', ...createSkpdHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getSkpdByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifySkpdHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeSkpdHandler);

export const skpdRoutes = route;
