import { UUID_REGEX } from '@core/constants/uuid';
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
route.post(`/:id{${UUID_REGEX}}/register-number`, ...assignPengujianRegisterNumberHandler);
route.delete(`/:id{${UUID_REGEX}}/register-number`, ...revokePengujianRegisterNumberHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getPengujianDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyPengujianHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removePengujianHandler);

export const labPengujianRoutes = route;
