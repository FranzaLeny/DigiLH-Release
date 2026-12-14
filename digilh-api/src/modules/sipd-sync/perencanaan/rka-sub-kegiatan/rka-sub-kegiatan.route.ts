import factory from '@core/lib/hono/factory';

import {
	syncRkaSubGiatDanaFromSipdHandler,
	syncRkaSubGiatFromSipdHandler,
	syncRkaSubGiatLabelFromSipdHandler,
	syncRkaSubGiatLokasiFromSipdHandler,
	syncRkaSubGiatOutputFromSipdHandler,
	syncRkaSubGiatTagFromSipdHandler
} from './rka-sub-kegiatan.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaSubGiatFromSipdHandler);
route.patch('/dana', ...syncRkaSubGiatDanaFromSipdHandler);
route.patch('/label', ...syncRkaSubGiatLabelFromSipdHandler);
route.patch('/lokasi', ...syncRkaSubGiatLokasiFromSipdHandler);
route.patch('/output', ...syncRkaSubGiatOutputFromSipdHandler);
route.patch('/tag', ...syncRkaSubGiatTagFromSipdHandler);

export const syncRkaSubGiatRoutes = route;
