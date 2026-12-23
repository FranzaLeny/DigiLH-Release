import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createPengaduanHandler,
	getPengaduanByIdHandler,
	getPengaduanCountHandler,
	getPengaduanListHandler,
	modifyPengaduanHandler,
	removePengaduanHandler
} from './pengaduan.controller';

const route = factory.createApp();

route.get('/', ...getPengaduanListHandler);
route.get('/count', ...getPengaduanCountHandler);
route.post('/', ...createPengaduanHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getPengaduanByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyPengaduanHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removePengaduanHandler);

export const pengaduanRoutes = route;
