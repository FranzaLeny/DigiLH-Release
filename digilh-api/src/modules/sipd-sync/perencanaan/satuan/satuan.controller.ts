import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncSatuanFromSipd } from './satuan.service';
import { SyncSatuanUpsertSchema } from './satuan.validator';

export const syncSatuanFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncSatuanUpsertSchema, 'Sinkronisasi Data Satuan dari SIPD'),
	authMiddleware({ prnc_satuan: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncSatuanFromSipd(items, session);
		return c.json(result);
	}
);
