import factory from '@core/lib/hono/factory';

import { syncDpaRegisterFromSipdHandler } from './dpa-register.controller';

const route = factory.createApp();

route.patch('/', ...syncDpaRegisterFromSipdHandler);

export const syncDpaRegisterRoutes = route;
