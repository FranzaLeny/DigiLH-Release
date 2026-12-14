import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	PresensiReportBulananQuerySchema,
	PresensiReportHarianQuerySchema
} from './presensi.validator';
import { getPresensiReportBulanan } from './presensi-report-bulanan.service';
import { getPresensiReportHarian } from './presensi-report-harian.service';

export const getPresensiReportHarianHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['list'] }),
	zValidator('query', PresensiReportHarianQuerySchema, 'Mengambil report presensi harian'),
	async (c) => {
		const query = c.req.valid('query');

		let tanggal = query.tanggal;
		if (!tanggal) {
			const now = new Date();
			now.setHours(now.getHours() + 8);
			tanggal = now.toISOString().split('T')[0];
		}

		const result = await getPresensiReportHarian(tanggal, query.pengaturanId, query.skpdId);
		return c.json(result);
	}
);

export const getPresensiReportBulananHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['list'] }),
	zValidator('query', PresensiReportBulananQuerySchema, 'Mengambil report presensi bulanan'),
	async (c) => {
		const query = c.req.valid('query');

		let bulan = query.bulan;
		let tahun = query.tahun;

		if (!bulan || !tahun) {
			const now = new Date();
			now.setHours(now.getHours() + 8);
			bulan = bulan || now.getMonth() + 1;
			tahun = tahun || now.getFullYear();
		}

		const result = await getPresensiReportBulanan({
			bulan,
			tahun,
			pengaturanId: query.pengaturanId,
			skpdId: query.skpdId,
			pegawaiId: query.pegawaiId
		});
		return c.json(result);
	}
);
