import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncSpjFromSipd } from './spj.service';
import { SyncSpjUpsertSchema } from './spj.validator';

export const syncSpjFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncSpjUpsertSchema, 'Sinkronisasi Data SPJ dari SIPD'),
	authMiddleware({ syncSipd: ['keuangan'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncSpjFromSipd(items, session);
		return c.json(result);
	}
);
