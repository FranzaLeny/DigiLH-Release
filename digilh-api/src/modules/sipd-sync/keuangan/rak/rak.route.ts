import factory from '@core/lib/hono/factory';

import { syncRakFromSipdHandler } from './rak.controller';

const route = factory.createApp();

route.patch('/', ...syncRakFromSipdHandler);

export const syncRakRoutes = route;
