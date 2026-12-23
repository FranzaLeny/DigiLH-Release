import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaSubGiatRinciKelompokHandler,
	getRkaSubGiatRinciKelompokByIdHandler,
	getRkaSubGiatRinciKelompokListHandler,
	modifyRkaSubGiatRinciKelompokHandler,
	removeRkaSubGiatRinciKelompokHandler
} from './rka-sub-kegiatan-rinci-kel.controller';

const route = factory.createApp();

route.get('/', ...getRkaSubGiatRinciKelompokListHandler);
route.post('/', ...createRkaSubGiatRinciKelompokHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaSubGiatRinciKelompokByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaSubGiatRinciKelompokHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeRkaSubGiatRinciKelompokHandler);

export const prncRkaSubGiatRinciKelompokRoutes = route;
