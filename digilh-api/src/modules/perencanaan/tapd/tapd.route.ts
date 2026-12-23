import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	assignTapdToRkaSkpdHandler,
	createTapdHandler,
	getTapdAnggotaListHandler,
	getTapdByIdHandler,
	getTapdListHandler,
	modifyTapdHandler,
	removeTapdHandler
} from './tapd.controller';

const route = factory.createApp();

route.get('/', ...getTapdListHandler);
route.get('/anggota', ...getTapdAnggotaListHandler);
route.post('/', ...createTapdHandler);
route.post('/assign-rka-skpd', ...assignTapdToRkaSkpdHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getTapdByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyTapdHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeTapdHandler);

export const prncTapdRoutes = route;
