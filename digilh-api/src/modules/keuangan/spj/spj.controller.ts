import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import { getLaporanSpj } from './spj.service';
import { LaporanSpjQuerySchema } from './spj.validator';

export const getLaporanSpjHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('query', LaporanSpjQuerySchema, 'Mendapatkan Laporan SPJ'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');
		const result = await getLaporanSpj(query, session);
		return c.json({ items: result }, 200);
	}
);
