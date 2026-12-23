import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createAkunHandler,
	getAkunByIdHandler,
	getAkunCountHandler,
	getAkunListHandler,
	modifyAkunHandler,
	removeAkunHandler
} from './akun.controller';

const route = factory.createApp();

route.get('/', ...getAkunListHandler);
route.get('/count', ...getAkunCountHandler);
route.post('/', ...createAkunHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getAkunByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyAkunHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeAkunHandler);

export const prncAkunRoutes = route;
