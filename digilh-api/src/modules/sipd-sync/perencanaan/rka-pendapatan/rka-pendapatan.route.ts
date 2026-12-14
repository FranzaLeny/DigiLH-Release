import factory from '@core/lib/hono/factory';

import { syncRkaPendapatanFromSipdHandler } from './rka-pendapatan.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaPendapatanFromSipdHandler);

export const syncRkaPendapatanRoutes = route;
