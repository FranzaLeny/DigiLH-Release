import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaSubGiatRinciKetHandler,
	getRkaSubGiatRinciKetByIdHandler,
	getRkaSubGiatRinciKetListHandler,
	modifyRkaSubGiatRinciKetHandler,
	removeRkaSubGiatRinciKetHandler
} from './rka-sub-kegiatan-rinci-ket.controller';

const route = factory.createApp();

route.get('/', ...getRkaSubGiatRinciKetListHandler);
route.post('/', ...createRkaSubGiatRinciKetHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaSubGiatRinciKetByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaSubGiatRinciKetHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaSubGiatRinciKetHandler);

export const prncRkaSubGiatRinciKetRoutes = route;
