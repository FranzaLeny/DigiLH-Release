import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaSubGiatHandler,
	getRkaSubGiatByIdHandler,
	getRkaSubGiatCountHandler,
	getRkaSubGiatListHandler,
	modifyRkaSubGiatHandler,
	removeRkaSubGiatHandler
} from './rka-sub-kegiatan.controller';

const route = factory.createApp();

route.get('/', ...getRkaSubGiatListHandler);
route.get('/count', ...getRkaSubGiatCountHandler);
route.post('/', ...createRkaSubGiatHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaSubGiatByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaSubGiatHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaSubGiatHandler);

export const prncRkaSubGiatRoutes = route;
