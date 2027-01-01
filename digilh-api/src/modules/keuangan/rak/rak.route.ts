import factory from '@core/lib/hono/factory';

import { getFormRakPerencanaanHandler, getLaporanRakHandler } from './rak.controller';

export const keuRakRoutes = factory.createApp();

keuRakRoutes.get('/laporan', ...getLaporanRakHandler);
keuRakRoutes.get('/form-perencanaan', ...getFormRakPerencanaanHandler);
