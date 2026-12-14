import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaPembiayaanFromSipd } from './rka-pembiayaan.service';
import { SyncRkaPembiayaanUpsertSchema } from './rka-pembiayaan.validator';

export const syncRkaPembiayaanFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaPembiayaanUpsertSchema, 'Sinkronisasi Data RKA Pembiayaan dari SIPD'),
	authMiddleware({ prnc_rka_pembiayaan: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaPembiayaanFromSipd(items, session);
		return c.json(result);
	}
);
