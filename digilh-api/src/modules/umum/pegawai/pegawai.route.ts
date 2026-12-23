import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createPegawaiHandler,
	getPegawaiByIdHandler,
	getPegawaiCountHandler,
	getPegawaiListHandler,
	modifyPegawaiHandler,
	removePegawaiHandler
} from './pegawai.controller';

const route = factory.createApp();

route.get('/', ...getPegawaiListHandler);
route.get('/count', ...getPegawaiCountHandler);
route.post('/', ...createPegawaiHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getPegawaiByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyPegawaiHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removePegawaiHandler);

export const pegawaiRoutes = route;
