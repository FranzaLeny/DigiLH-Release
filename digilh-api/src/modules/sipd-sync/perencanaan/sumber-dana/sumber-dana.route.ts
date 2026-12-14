import factory from '@core/lib/hono/factory';

import {
	syncMapSumberDanaTahunFromSipdHandler,
	syncSumberDanaFromSipdHandler
} from './sumber-dana.controller';

const route = factory.createApp();

route.patch('/', ...syncSumberDanaFromSipdHandler);
route.patch('/tahun', ...syncMapSumberDanaTahunFromSipdHandler);

export const syncSumberDanaRoutes = route;
