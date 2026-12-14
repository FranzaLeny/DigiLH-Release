import factory from '@core/lib/hono/factory';

import {
	syncMapStandarHargaAkunFromSipdHandler,
	syncStandarHargaFromSipdHandler
} from './standar-harga.controller';

const route = factory.createApp();

route.patch('/', ...syncStandarHargaFromSipdHandler);
route.patch('/akun', ...syncMapStandarHargaAkunFromSipdHandler);

export const syncStandarHargaRoutes = route;
