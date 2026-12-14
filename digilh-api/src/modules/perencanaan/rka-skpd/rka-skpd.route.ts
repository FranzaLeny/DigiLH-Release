import { UUID_REGEX } from '@core/constants/uuid';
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
route.get(`/:id{${UUID_REGEX}}`, ...getRkaSkpdByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyRkaSkpdHandler);

route.post(`/:id{${UUID_REGEX}}/kepala`, ...createRkaSkpdKepalaHandler);
route.patch(`/:id{${UUID_REGEX}}/kepala`, ...modifyRkaSkpdKepalaHandler);
route.get(`/:id{${UUID_REGEX}}/kepala`, ...getRkaSkpdKepalaHandler);

export const prncRkaSkpdRoutes = route;
