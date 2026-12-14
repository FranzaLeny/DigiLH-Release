import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createPermohonanHandler,
	getPermohonanDetailHandler,
	getPermohonanListHandler,
	modifyPermohonanHandler,
	removePermohonanHandler
} from './lab-permohonan.controller';

const route = factory.createApp();

route.get('/', ...getPermohonanListHandler);
route.post('/', ...createPermohonanHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getPermohonanDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyPermohonanHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removePermohonanHandler);

export const labPermohonanRoutes = route;
