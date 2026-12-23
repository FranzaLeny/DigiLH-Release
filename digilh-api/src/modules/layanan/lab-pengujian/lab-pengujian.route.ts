import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	assignPengujianRegisterNumberHandler,
	createPengujianHandler,
	getPengujianDetailHandler,
	getPengujianListHandler,
	modifyPengujianHandler,
	removePengujianHandler,
	revokePengujianRegisterNumberHandler
} from './lab-pengujian.controller';

const route = factory.createApp();

route.get('/', ...getPengujianListHandler);
route.post('/', ...createPengujianHandler);
route.post(`/:id{${UUID_V7_REGEX}}/register-number`, ...assignPengujianRegisterNumberHandler);
route.delete(`/:id{${UUID_V7_REGEX}}/register-number`, ...revokePengujianRegisterNumberHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getPengujianDetailHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyPengujianHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removePengujianHandler);

export const labPengujianRoutes = route;
