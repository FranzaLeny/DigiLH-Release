import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createStandarHargaHandler,
	getStandarHargaByIdHandler,
	getStandarHargaCountHandler,
	getStandarHargaListHandler,
	modifyStandarHargaHandler,
	removeStandarHargaHandler
} from './standar-harga.controller';

const route = factory.createApp();

route.get('/', ...getStandarHargaListHandler);
route.get('/count', ...getStandarHargaCountHandler);
route.post('/', ...createStandarHargaHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getStandarHargaByIdHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyStandarHargaHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeStandarHargaHandler);

export const prncStandarHargaRoutes = route;
