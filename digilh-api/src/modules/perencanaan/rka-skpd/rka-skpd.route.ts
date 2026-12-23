import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createRkaSkpdKepalaHandler,
	getRkaSkpdByIdHandler,
	getRkaSkpdKepalaHandler,
	getRkaSkpdListHandler,
	modifyRkaSkpdHandler,
	modifyRkaSkpdKepalaHandler
} from './rka-skpd.controller';

const route = factory.createApp();

route.get('/', ...getRkaSkpdListHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getRkaSkpdByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyRkaSkpdHandler);

route.post(`/:id{${UUID_V7_REGEX}}/kepala`, ...createRkaSkpdKepalaHandler);
route.patch(`/:id{${UUID_V7_REGEX}}/kepala`, ...modifyRkaSkpdKepalaHandler);
route.get(`/:id{${UUID_V7_REGEX}}/kepala`, ...getRkaSkpdKepalaHandler);

export const prncRkaSkpdRoutes = route;
