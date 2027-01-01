import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import { getFormRakFromPerencanaan, getLaporanRak } from './rak.service';
import { FormRakPerencanaanQuerySchema, LaporanRakQuerySchema } from './rak.validator';

export const getLaporanRakHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('query', LaporanRakQuerySchema, 'Mendapatkan Laporan RAK'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRak(query);
		return c.json({ items: result }, 200);
	}
);

export const getFormRakPerencanaanHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('query', FormRakPerencanaanQuerySchema, 'Mendapatkan Form RAK dari Data Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getFormRakFromPerencanaan(query);
		return c.json({ items: result }, 200);
	}
);
