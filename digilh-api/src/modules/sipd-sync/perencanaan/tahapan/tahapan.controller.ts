import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncTahapanFromSipd } from './tahapan.service';
import { SyncTahapanUpsertSchema } from './tahapan.validator';

export const syncTahapanFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncTahapanUpsertSchema, 'Sinkronisasi Data Tahapan dari SIPD'),
	authMiddleware({ prnc_tahapan: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncTahapanFromSipd(items, session);
		return c.json(result);
	}
);
