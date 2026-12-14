import { UUID_REGEX } from '@core/constants/uuid';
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
route.get(`/:id{${UUID_REGEX}}`, ...getRkaSubGiatRinciByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyRkaSubGiatRinciHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeRkaSubGiatRinciHandler);

export const prncRkaSubGiatRinciRoutes = route;
