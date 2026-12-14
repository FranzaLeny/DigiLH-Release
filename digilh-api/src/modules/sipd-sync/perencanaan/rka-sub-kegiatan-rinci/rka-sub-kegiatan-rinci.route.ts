import factory from '@core/lib/hono/factory';

import { syncRkaSubGiatRinciFromSipdHandler } from './rka-sub-kegiatan-rinci.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaSubGiatRinciFromSipdHandler);

export const syncRkaSubGiatRinciRoutes = route;
