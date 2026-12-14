import factory from '@core/lib/hono/factory';

import { syncSkpdFromSipdHandler } from './skpd.controller';

const route = factory.createApp();

route.patch('/', ...syncSkpdFromSipdHandler);

export const syncSkpdRoutes = route;
