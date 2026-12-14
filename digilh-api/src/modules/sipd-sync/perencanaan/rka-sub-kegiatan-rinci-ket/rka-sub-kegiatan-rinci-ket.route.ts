import factory from '@core/lib/hono/factory';

import { syncRkaSubGiatRinciKetFromSipdHandler } from './rka-sub-kegiatan-rinci-ket.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaSubGiatRinciKetFromSipdHandler);

export const syncRkaSubGiatRinciKetRoutes = route;
