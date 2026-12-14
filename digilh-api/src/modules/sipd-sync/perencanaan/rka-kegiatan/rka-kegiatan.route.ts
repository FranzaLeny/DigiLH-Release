import factory from '@core/lib/hono/factory';

import {
	syncRkaGiatCapaianFromSipdHandler,
	syncRkaGiatFromSipdHandler,
	syncRkaGiatHasilFromSipdHandler,
	syncRkaGiatOutputFromSipdHandler
} from './rka-kegiatan.controller';

const route = factory.createApp();

route.patch('/', ...syncRkaGiatFromSipdHandler);
route.patch('/capaian', ...syncRkaGiatCapaianFromSipdHandler);
route.patch('/hasil', ...syncRkaGiatHasilFromSipdHandler);
route.patch('/output', ...syncRkaGiatOutputFromSipdHandler);

export const syncRkaGiatRoutes = route;
