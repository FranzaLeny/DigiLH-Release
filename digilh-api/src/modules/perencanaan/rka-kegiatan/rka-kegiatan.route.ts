import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaGiatHandler,
	getRkaGiatByIdHandler,
	getRkaGiatCountHandler,
	getRkaGiatListHandler,
	modifyRkaGiatHandler,
	removeRkaGiatHandler
} from './rka-kegiatan.controller';

const route = factory.createApp();

route.get('/', ...getRkaGiatListHandler);
route.get('/count', ...getRkaGiatCountHandler);
route.post('/', ...createRkaGiatHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getRkaGiatByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyRkaGiatHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeRkaGiatHandler);

export const prncRkaGiatRoutes = route;
