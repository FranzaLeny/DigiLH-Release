import factory from '@core/lib/hono/factory';

import { syncSatuanFromSipdHandler } from './satuan.controller';

const route = factory.createApp();

route.patch('/', ...syncSatuanFromSipdHandler);

export const syncSatuanRoutes = route;
