import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRakSkpdFromSipd } from './rak-skpd.service';
import { SyncRakSkpdUpsertSchema } from './rak-skpd.validator';

export const syncRakSkpdFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRakSkpdUpsertSchema, 'Sinkronisasi Data RAK SKPD dari SIPD'),
	authMiddleware({ syncSipd: ['keuangan'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRakSkpdFromSipd(items, session);
		return c.json(result);
	}
);
