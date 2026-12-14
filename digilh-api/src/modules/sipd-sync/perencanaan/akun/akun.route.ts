import factory from '@core/lib/hono/factory';

import { syncAkunFromSipdHandler, syncMapAkunTahunFromSipdHandler } from './akun.controller';

const route = factory.createApp();

route.patch('/', ...syncAkunFromSipdHandler);
route.patch('/tahun', ...syncMapAkunTahunFromSipdHandler);

export const syncAkunRoutes = route;
