import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createPerjalananDinasHandler,
	generatePerjalananDinasFromNotaDinasHandler,
	getLaporanPerjalananDinasHandler,
	getManyPelaksanaHandler,
	getPerjalananDinasByIdHandler,
	getPerjalananDinasCountHandler,
	getPerjalananDinasListHandler,
	getPerjalananDinasRegisterBookHandler,
	getPerjalananDinasRekapHandler,
	getPerjalananDinasReportHandler,
	modifyPerjalananDinasHandler,
	proposePerjalananDinasHandler,
	registerPerjalananDinasHandler,
	removePerjalananDinasHandler
} from './perjalanan-dinas.controller';

const route = factory.createApp();

route.get('/', ...getPerjalananDinasListHandler);
route.get('/count', ...getPerjalananDinasCountHandler);
route.post('/', ...createPerjalananDinasHandler);
route.post('/from-nota-dinas', ...generatePerjalananDinasFromNotaDinasHandler);
route.get('/report/pelaksana', ...getPerjalananDinasReportHandler);
route.get('/pelaksana', ...getManyPelaksanaHandler);
route.get('/registered', ...getPerjalananDinasRegisterBookHandler);
route.get('/rekap', ...getPerjalananDinasRekapHandler);
route.post(`/:id{${UUID_V7_REGEX}}/laporan`, ...getLaporanPerjalananDinasHandler);
route.post(`/:id{${UUID_V7_REGEX}}/register`, ...registerPerjalananDinasHandler);
route.post(`/:id{${UUID_V7_REGEX}}/propose`, ...proposePerjalananDinasHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getPerjalananDinasByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyPerjalananDinasHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removePerjalananDinasHandler);

export const perjalananDinasRoutes = route;
