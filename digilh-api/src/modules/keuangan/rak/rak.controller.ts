import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import { getLaporanRak } from './rak.service';
import { LaporanRakQuerySchema } from './rak.validator';

export const getLaporanRakHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('query', LaporanRakQuerySchema, 'Mendapatkan Laporan RAK'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getLaporanRak(query);
		return c.json({ items: result }, 200);
	}
);
