import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import { getLaporanRkaBlSkpd } from './rka-lap-bl-skpd.service';
import { getLaporanRkaSubGiat } from './rka-lap-bl-sub-giat.service';
import { getLaporanRkaPendapatan } from './rka-lap-pendapatan.service';
import { getLaporanRkaRingkasanSkpd } from './rka-lap-ringkasan-skpd.service';
import {
	LaporanBlSkpdQuerySchema,
	LaporanBlSubGiatQuerySchema,
	LaporanPendapatanSkpdQuerySchema,
	LaporanRingkasanSkpdQuerySchema
} from './rka-laporan.validator';

export const getLaporanBlSubGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['get'] }),
	zValidator('query', LaporanBlSubGiatQuerySchema, 'Mendapatkan Laporan Rinci Belanja Sub Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRkaSubGiat(query);
		return c.json(result);
	}
);

export const getLaporanPendapatanSkpdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['get'] }),
	zValidator('query', LaporanPendapatanSkpdQuerySchema, 'Mendapatkan Laporan Pendapatan SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRkaPendapatan(query);
		return c.json(result);
	}
);

export const getLaporanBlSkpdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['get'] }),
	zValidator('query', LaporanBlSkpdQuerySchema, 'Mendapatkan Laporan Rekap Belanja SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRkaBlSkpd(query);
		return c.json(result);
	}
);

export const getLaporanRingkasanSkpdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['get'] }),
	zValidator('query', LaporanRingkasanSkpdQuerySchema, 'Mendapatkan Laporan Ringkasan SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRkaRingkasanSkpd(query);
		return c.json(result);
	}
);
