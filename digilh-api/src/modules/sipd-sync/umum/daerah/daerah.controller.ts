import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncDaerahFromSipd } from './daerah.service';
import { SyncDaerahUpsertSchema } from './daerah.validator';

export const syncDaerahFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncDaerahUpsertSchema, 'Sinkronisasi Data Daerah dari SIPD'),
	authMiddleware({ daerah: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncDaerahFromSipd(items, session);
		return c.json(result);
	}
);
