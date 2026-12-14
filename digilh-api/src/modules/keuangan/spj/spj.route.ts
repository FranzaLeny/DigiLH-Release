import factory from '@core/lib/hono/factory';

import { getLaporanSpjHandler } from './spj.controller';

export const keuSpjRoutes = factory.createApp();

keuSpjRoutes.get('/laporan', ...getLaporanSpjHandler);
