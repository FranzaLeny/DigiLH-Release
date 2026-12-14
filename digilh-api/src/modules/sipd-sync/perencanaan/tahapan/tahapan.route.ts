import factory from '@core/lib/hono/factory';

import { syncTahapanFromSipdHandler } from './tahapan.controller';

const route = factory.createApp();

route.patch('/', ...syncTahapanFromSipdHandler);

export const syncTahapanRoutes = route;
