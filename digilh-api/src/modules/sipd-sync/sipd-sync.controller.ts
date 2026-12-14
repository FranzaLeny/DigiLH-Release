import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';

export const getSipdSyncStatusHandler = factory.createHandlers(authMiddleware(), (c) => {
	const session = c.get('session');
	return c.json({
		session: { ...session },
		status: 'ok',
		version: '1.0.0',
		timestamp: new Date().toISOString(),
		modules: [
			'jadwal',
			'keuangan/dpa-register',
			'keuangan/rak',
			'keuangan/rak-skpd',
			'keuangan/spj',
			'perencanaan/akun',
			'perencanaan/satuan',
			'perencanaan/sumber-dana',
			'perencanaan/standar-harga',
			'perencanaan/tahapan',
			'perencanaan/rka/skpd',
			'perencanaan/rka/kegiatan',
			'perencanaan/rka/sub-kegiatan',
			'perencanaan/rka/sub-kegiatan/rinci-ket',
			'perencanaan/rka/sub-kegiatan/rinci-kel',
			'perencanaan/rka/sub-kegiatan/rinci',
			'perencanaan/rka/pembiayaan',
			'perencanaan/rka/pendapatan',
			'umum/daerah',
			'umum/skpd'
		]
	});
});
