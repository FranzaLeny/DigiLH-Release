import factory from '@core/lib/hono/factory';

import { getLaporanRakHandler } from './rak.controller';

export const keuRakRoutes = factory.createApp();

keuRakRoutes.get('/laporan', ...getLaporanRakHandler);
