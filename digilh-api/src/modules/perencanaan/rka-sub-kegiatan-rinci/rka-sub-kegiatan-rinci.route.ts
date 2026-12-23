import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaSubGiatRinciHandler,
	getRkaSubGiatRinciByIdHandler,
	getRkaSubGiatRinciListHandler,
	modifyRkaSubGiatRinciHandler,
	removeRkaSubGiatRinciHandler
} from './rka-sub-kegiatan-rinci.controller';

const route = factory.createApp();

route.get('/', ...getRkaSubGiatRinciListHandler);
route.post('/', ...createRkaSubGiatRinciHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaSubGiatRinciByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaSubGiatRinciHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaSubGiatRinciHandler);

export const prncRkaSubGiatRinciRoutes = route;
