import factory from '@core/lib/hono/factory';

import { syncRkaSubGiatRinciKelFromSipdHandler } from './rka-sub-kegiatan-rinci-kel.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaSubGiatRinciKelFromSipdHandler);

export const syncRkaSubGiatRinciKelRoutes = route;
