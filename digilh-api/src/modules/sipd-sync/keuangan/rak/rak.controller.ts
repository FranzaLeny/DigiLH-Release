import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRakFromSipd } from './rak.service';
import { SyncRakUpsertSchema } from './rak.validator';

export const syncRakFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRakUpsertSchema, 'Sinkronisasi Data RAK dari SIPD'),
	authMiddleware({ syncSipd: ['keuangan'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRakFromSipd(items, session);
		return c.json(result);
	}
);
