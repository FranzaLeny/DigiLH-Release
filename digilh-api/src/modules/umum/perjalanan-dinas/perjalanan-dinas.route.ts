import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createPerjalananDinasHandler,
	getLaporanPerjalananDinasHandler,
	getManyPelaksanaHandler,
	getPerjalananDinasByIdHandler,
	getPerjalananDinasCountHandler,
	getPerjalananDinasListHandler,
	getPerjalananDinasRegisterBookHandler,
	getPerjalananDinasRekapHandler,
	getPerjalananDinasReportHandler,
	modifyPerjalananDinasHandler,
	registerPerjalananDinasHandler,
	removePerjalananDinasHandler
} from './perjalanan-dinas.controller';

const route = factory.createApp();

route.get('/', ...getPerjalananDinasListHandler);
route.get('/count', ...getPerjalananDinasCountHandler);
route.post('/', ...createPerjalananDinasHandler);
route.get('/report/pelaksana', ...getPerjalananDinasReportHandler);
route.get('/pelaksana', ...getManyPelaksanaHandler);
route.get('/registered', ...getPerjalananDinasRegisterBookHandler);
route.get('/rekap', ...getPerjalananDinasRekapHandler);
route.post(`/:id{${UUID_REGEX}}/laporan`, ...getLaporanPerjalananDinasHandler);
route.post(`/:id{${UUID_REGEX}}/register`, ...registerPerjalananDinasHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getPerjalananDinasByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyPerjalananDinasHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removePerjalananDinasHandler);

export const perjalananDinasRoutes = route;
