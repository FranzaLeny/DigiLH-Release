import factory from '@core/lib/hono/factory';

import { syncDaerahFromSipdHandler } from './daerah.controller';

const route = factory.createApp();

route.patch('/', ...syncDaerahFromSipdHandler);

export const syncDaerahRoutes = route;
