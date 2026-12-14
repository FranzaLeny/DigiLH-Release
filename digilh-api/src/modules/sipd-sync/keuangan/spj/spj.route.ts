import factory from '@core/lib/hono/factory';

import { syncSpjFromSipdHandler } from './spj.controller';

const route = factory.createApp();

route.patch('/', ...syncSpjFromSipdHandler);

export const syncSpjRoutes = route;
