import { config } from 'zod/mini';
import { id } from 'zod/v4/locales';

import factory from '@core/lib/hono/factory';
import { routeErrorHandler } from '@core/utils/error';
import { keuRakRoutes } from '@modules/keuangan/rak/rak.route';
import { keuSpjRoutes } from '@modules/keuangan/spj/spj.route';
import { beritaRoutes } from '@modules/layanan/berita/berita.route';
import { dokumenPublikRoutes } from '@modules/layanan/dokumen-publik/dokumen-publik.route';
import { faqRoutes } from '@modules/layanan/faq/faq.route';
import { kinerjaRoutes } from '@modules/layanan/kinerja/kinerja.route';
import { labParameterRoutes } from '@modules/layanan/lab-parameter/lab-parameter.route';
import { labPengujianRoutes } from '@modules/layanan/lab-pengujian/lab-pengujian.route';
import { labPermohonanRoutes } from '@modules/layanan/lab-permohonan/lab-permohonan.route';
import { labTitikPantauRoutes } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.route';
import { layananPublikRoutes } from '@modules/layanan/layanan-publik/layanan-publik.route';
import { pengaduanRoutes } from '@modules/layanan/pengaduan/pengaduan.route';
import { programRoutes } from '@modules/layanan/program/program.route';
import { prncAkunRoutes } from '@modules/perencanaan/akun/akun.route';
import { prncRkaJadwalRoutes } from '@modules/perencanaan/rka-jadwal/rka-jadwal.route';
import { prncRkaGiatRoutes } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.route';
import { prncRkaLaporanRoutes } from '@modules/perencanaan/rka-laporan/rka-laporan.route';
import { prncRkaPembiayaanRoutes } from '@modules/perencanaan/rka-pembiayaan/rka-pembiayaan.route';
import { prncRkaPendapatanRoutes } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.route';
import { prncRkaSkpdRoutes } from '@modules/perencanaan/rka-skpd/rka-skpd.route';
import { prncRkaSubGiatRoutes } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.route';
import { prncRkaSubGiatRinciRoutes } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.route';
import { prncRkaSubGiatRinciKelompokRoutes } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.route';
import { prncRkaSubGiatRinciKetRoutes } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.route';
import { satuanRoutes } from '@modules/perencanaan/satuan/satuan.route';
import { prncStandarHargaRoutes } from '@modules/perencanaan/standar-harga/standar-harga.route';
import { sumberDanaRoutes } from '@modules/perencanaan/sumber-dana/sumber-dana.route';
import { prncTahapanRoutes } from '@modules/perencanaan/tahapan/tahapan.route';
import { prncTapdRoutes } from '@modules/perencanaan/tapd/tapd.route';
import { sipdSyncRoutes } from '@modules/sipd-sync/sipd-sync.route';
import { authRoutes } from '@modules/sistem/auth/auth.route';
import { organisasiRoutes } from '@modules/sistem/organisasi/organisasi.route';
import { storageRoutes } from '@modules/sistem/storage/storage.route';
import { daerahRoutes } from '@modules/umum/daerah/daerah.route';
import { suratKlasifikasiRoutes } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.route';
import { kopSuratRoutes } from '@modules/umum/kop-surat/kop-surat.route';
import { notaDinasPdRoutes } from '@modules/umum/nota-dinas-pd/nota-dinas-pd.route';
import { pangkatGolonganRoutes } from '@modules/umum/pangkat-golongan/pangkat-golongan.route';
import { pegawaiRoutes } from '@modules/umum/pegawai/pegawai.route';
import { penomoranRoutes } from '@modules/umum/penomoran/penomoran.route';
import { perjalananDinasRoutes } from '@modules/umum/perjalanan-dinas/perjalanan-dinas.route';
import { presensiRoutes } from '@modules/umum/presensi/presensi.route';
import { skpdRoutes } from '@modules/umum/skpd/skpd.route';
import { suratKeluarRoutes } from '@modules/umum/surat-keluar/surat-keluar.route';
import { suratMasukRoutes } from '@modules/umum/surat-masuk/surat-masuk.route';
import { suratPengantarRoutes } from '@modules/umum/surat-pengantar/surat-pengantar.route';

config(id());

const app = factory.createApp();

app.notFound((c) => {
	return c.json(
		{ error: 'NOT_FOUND', message: 'Rute atau sumber daya yang diminta tidak ditemukan.' },
		404
	);
});

app.onError(async (e, c) => {
	const { statusCode, ...errors } = await routeErrorHandler(e);
	return c.json(errors, statusCode);
});

app.get('/server-time', async (c) => {
	return c.json({ time: new Date().toISOString() }, 200);
});
app.route('/auth', authRoutes);
app.route('/storage', storageRoutes);
app.route('/sistem/organisasi', organisasiRoutes);

app.route('/umum/daerah', daerahRoutes);
app.route('/umum/pangkat-golongan', pangkatGolonganRoutes);
app.route('/umum/skpd', skpdRoutes);
app.route('/umum/kop-surat', kopSuratRoutes);
app.route('/umum/pegawai', pegawaiRoutes);
app.route('/umum/presensi', presensiRoutes);
app.route('/umum/penomoran', penomoranRoutes);
app.route('/umum/surat/klasifikasi', suratKlasifikasiRoutes);
app.route('/umum/surat/keluar', suratKeluarRoutes);
app.route('/umum/surat/masuk', suratMasukRoutes);
app.route('/umum/surat/pengantar', suratPengantarRoutes);
app.route('/umum/surat/nota-dinas-pd', notaDinasPdRoutes);
app.route('/umum/surat/perjalanan-dinas', perjalananDinasRoutes);

app.route('/perencanaan/akun', prncAkunRoutes);
app.route('/perencanaan/tahapan', prncTahapanRoutes);
app.route('/perencanaan/satuan', satuanRoutes);
app.route('/perencanaan/standar-harga', prncStandarHargaRoutes);
app.route('/perencanaan/sumber-dana', sumberDanaRoutes);
app.route('/perencanaan/rka/kegiatan', prncRkaGiatRoutes);
app.route('/perencanaan/rka/jadwal', prncRkaJadwalRoutes);
app.route('/perencanaan/rka/sub-kegiatan/keterangan', prncRkaSubGiatRinciKetRoutes);
app.route('/perencanaan/rka/sub-kegiatan/kelompok', prncRkaSubGiatRinciKelompokRoutes);
app.route('/perencanaan/rka/sub-kegiatan/rinci', prncRkaSubGiatRinciRoutes);
app.route('/perencanaan/rka/sub-kegiatan', prncRkaSubGiatRoutes);
app.route('/perencanaan/rka/skpd', prncRkaSkpdRoutes);
app.route('/perencanaan/rka/laporan', prncRkaLaporanRoutes);
app.route('/perencanaan/tapd', prncTapdRoutes);
app.route('/perencanaan/rka/pembiayaan', prncRkaPembiayaanRoutes);
app.route('/perencanaan/rka/pendapatan', prncRkaPendapatanRoutes);

app.route('/keuangan/rak', keuRakRoutes);
app.route('/keuangan/spj', keuSpjRoutes);

app.route('/layanan/pengaduan', pengaduanRoutes);
app.route('/layanan/berita', beritaRoutes);
app.route('/layanan/publik', layananPublikRoutes);
app.route('/layanan/dokumen', dokumenPublikRoutes);
app.route('/layanan/kinerja', kinerjaRoutes);
app.route('/layanan/program', programRoutes);
app.route('/layanan/faq', faqRoutes);
app.route('/layanan/lab/parameter', labParameterRoutes);
app.route('/layanan/lab/titik-pantau', labTitikPantauRoutes);
app.route('/layanan/lab/permohonan', labPermohonanRoutes);
app.route('/layanan/lab/pengujian', labPengujianRoutes);

app.route('/sipd-sync', sipdSyncRoutes);

export default app;
