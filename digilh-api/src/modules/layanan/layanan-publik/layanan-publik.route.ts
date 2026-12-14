import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createLayananPublikHandler,
	deleteLayananPublikHandler,
	getLayananPublikDetailHandler,
	getLayananPublikListHandler,
	updateLayananPublikHandler
} from './layanan-publik.controller';

const route = factory.createApp();

route.get('/', ...getLayananPublikListHandler);
route.post('/', ...createLayananPublikHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getLayananPublikDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...updateLayananPublikHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...deleteLayananPublikHandler);

export const layananPublikRoutes = route;
