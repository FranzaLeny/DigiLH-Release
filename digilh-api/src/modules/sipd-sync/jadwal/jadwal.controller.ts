import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncFromSipd } from './jadwal.service';
import { SyncUpsertSchema } from './jadwal.validator';

export const syncSipdHandler = factory.createHandlers(
	zValidator('json', SyncUpsertSchema, 'Sinkronisasi Data Jadwal dari SIPD'),
	authMiddleware({ prnc_rka_jadwal: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncFromSipd(items, session);
		return c.json(result);
	}
);
