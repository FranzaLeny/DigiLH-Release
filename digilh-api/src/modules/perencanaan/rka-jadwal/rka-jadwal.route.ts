import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaJadwalHandler,
	getRkaJadwalActiveHandler,
	getRkaJadwalByIdHandler,
	getRkaJadwalCountHandler,
	getRkaJadwalListHandler,
	modifyRkaJadwalHandler,
	removeRkaJadwalHandler
} from './rka-jadwal.controller';

const route = factory.createApp();

route.get('/', ...getRkaJadwalListHandler);
route.get('/count', ...getRkaJadwalCountHandler);
route.get('/active', ...getRkaJadwalActiveHandler);
route.post('/', ...createRkaJadwalHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getRkaJadwalByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyRkaJadwalHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeRkaJadwalHandler);

export const prncRkaJadwalRoutes = route;
