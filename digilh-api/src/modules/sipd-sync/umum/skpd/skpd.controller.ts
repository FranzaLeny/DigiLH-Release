import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncSkpdFromSipd } from './skpd.service';
import { SyncSkpdUpsertSchema } from './skpd.validator';

export const syncSkpdFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncSkpdUpsertSchema, 'Sinkronisasi Data SKPD dari SIPD'),
	authMiddleware({ skpd: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncSkpdFromSipd(items, session);
		return c.json(result);
	}
);
