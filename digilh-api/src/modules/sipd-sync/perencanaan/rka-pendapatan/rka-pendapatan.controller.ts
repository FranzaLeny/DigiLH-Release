import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaPendapatanFromSipd } from './rka-pendapatan.service';
import { SyncRkaPendapatanUpsertSchema } from './rka-pendapatan.validator';

export const syncRkaPendapatanFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaPendapatanUpsertSchema, 'Sinkronisasi Data RKA Pendapatan dari SIPD'),
	authMiddleware({ prnc_rka_pendapatan: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaPendapatanFromSipd(items, session);
		return c.json(result);
	}
);
