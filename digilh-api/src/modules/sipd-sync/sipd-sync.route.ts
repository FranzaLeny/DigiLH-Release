import factory from '@core/lib/hono/factory';

import { syncJadwalRoutes } from './jadwal/jadwal.route';
import { syncDpaRegisterRoutes } from './keuangan/dpa-register/dpa-register.route';
import { syncRakRoutes } from './keuangan/rak/rak.route';
import { syncRakSkpdRoutes } from './keuangan/rak-skpd/rak-skpd.route';
import { syncSpjRoutes } from './keuangan/spj/spj.route';
import { syncAkunRoutes } from './perencanaan/akun/akun.route';
import { syncRkaGiatRoutes } from './perencanaan/rka-kegiatan/rka-kegiatan.route';
import { syncRkaPembiayaanRoutes } from './perencanaan/rka-pembiayaan/rka-pembiayaan.route';
import { syncRkaPendapatanRoutes } from './perencanaan/rka-pendapatan/rka-pendapatan.route';
import { syncRkaSkpdRoutes } from './perencanaan/rka-skpd/rka-skpd.route';
import { syncRkaSubGiatRoutes } from './perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.route';
import { syncRkaSubGiatRinciRoutes } from './perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.route';
import { syncRkaSubGiatRinciKelRoutes } from './perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.route';
import { syncRkaSubGiatRinciKetRoutes } from './perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.route';
import { syncSatuanRoutes } from './perencanaan/satuan/satuan.route';
import { syncStandarHargaRoutes } from './perencanaan/standar-harga/standar-harga.route';
import { syncSumberDanaRoutes } from './perencanaan/sumber-dana/sumber-dana.route';
import { syncTahapanRoutes } from './perencanaan/tahapan/tahapan.route';
import { getSipdSyncStatusHandler } from './sipd-sync.controller';
import { syncDaerahRoutes } from './umum/daerah/daerah.route';
import { syncSkpdRoutes } from './umum/skpd/skpd.route';

const route = factory.createApp();

// Semua sync routes dilindungi oleh API Key middleware
// route.use('/*', syncAuthMiddleware({ syncSipd: ['keuangan', 'perencanaan'] }));

// Status endpoint
route.get('/status', ...getSipdSyncStatusHandler);

// Mount sub-routes
route.route('/jadwal', syncJadwalRoutes);
route.route('/keuangan/dpa-register', syncDpaRegisterRoutes);
route.route('/keuangan/rak', syncRakRoutes);
route.route('/keuangan/rak-skpd', syncRakSkpdRoutes);
route.route('/keuangan/spj', syncSpjRoutes);
route.route('/perencanaan/akun', syncAkunRoutes);
route.route('/perencanaan/satuan', syncSatuanRoutes);
route.route('/perencanaan/sumber-dana', syncSumberDanaRoutes);
route.route('/perencanaan/standar-harga', syncStandarHargaRoutes);
route.route('/perencanaan/tahapan', syncTahapanRoutes);
route.route('/perencanaan/rka/skpd', syncRkaSkpdRoutes);
route.route('/perencanaan/rka/kegiatan', syncRkaGiatRoutes);
route.route('/perencanaan/rka/sub-kegiatan/rinci-ket', syncRkaSubGiatRinciKetRoutes);
route.route('/perencanaan/rka/sub-kegiatan/rinci-kel', syncRkaSubGiatRinciKelRoutes);
route.route('/perencanaan/rka/sub-kegiatan/rinci', syncRkaSubGiatRinciRoutes);
route.route('/perencanaan/rka/sub-kegiatan', syncRkaSubGiatRoutes);
route.route('/perencanaan/rka/pembiayaan', syncRkaPembiayaanRoutes);
route.route('/perencanaan/rka/pendapatan', syncRkaPendapatanRoutes);
route.route('/umum/daerah', syncDaerahRoutes);
route.route('/umum/skpd', syncSkpdRoutes);

export const sipdSyncRoutes = route;
