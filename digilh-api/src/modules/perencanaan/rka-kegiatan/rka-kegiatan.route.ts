import { UUID_V7_REGEX } from '@core/constants/uuid';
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
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaGiatByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaGiatHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaGiatHandler);

export const prncRkaGiatRoutes = route;
