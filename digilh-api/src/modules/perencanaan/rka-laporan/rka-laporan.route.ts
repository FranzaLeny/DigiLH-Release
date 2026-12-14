import factory from '@core/lib/hono/factory';

import {
	getLaporanBlSkpdHandler,
	getLaporanBlSubGiatHandler,
	getLaporanPendapatanSkpdHandler,
	getLaporanRingkasanSkpdHandler
} from './rka-laporan.controller';

const route = factory.createApp();

route.get('/belanja-sub-kegiatan', ...getLaporanBlSubGiatHandler);
route.get('/pendapatan-skpd', ...getLaporanPendapatanSkpdHandler);
route.get('/belanja-skpd', ...getLaporanBlSkpdHandler);
route.get('/ringkasan-skpd', ...getLaporanRingkasanSkpdHandler);

export const prncRkaLaporanRoutes = route;
