import factory from '@core/lib/hono/factory';

import { syncRakSkpdFromSipdHandler } from './rak-skpd.controller';

const route = factory.createApp();

route.patch('/', ...syncRakSkpdFromSipdHandler);

export const syncRakSkpdRoutes = route;
