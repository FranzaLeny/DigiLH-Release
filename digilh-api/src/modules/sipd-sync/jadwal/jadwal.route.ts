import factory from '@core/lib/hono/factory';

import { syncSipdHandler } from './jadwal.controller';

const route = factory.createApp();

route.patch('/', ...syncSipdHandler);

export const syncJadwalRoutes = route;
