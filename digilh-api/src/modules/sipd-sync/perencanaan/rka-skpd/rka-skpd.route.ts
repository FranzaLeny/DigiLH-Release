import factory from '@core/lib/hono/factory';

import {
	syncRkaSkpdFromSipdHandler,
	syncRkaSkpdKepalaFromSipdHandler
} from './rka-skpd.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaSkpdFromSipdHandler);
route.patch('/kepala', ...syncRkaSkpdKepalaFromSipdHandler);

export const syncRkaSkpdRoutes = route;
