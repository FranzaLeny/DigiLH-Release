import factory from '@core/lib/hono/factory';

import { syncRkaPembiayaanFromSipdHandler } from './rka-pembiayaan.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaPembiayaanFromSipdHandler);

export const syncRkaPembiayaanRoutes = route;
