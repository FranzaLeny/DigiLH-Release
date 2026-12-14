import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaSkpdFromSipd, syncRkaSkpdKepalaFromSipd } from './rka-skpd.service';
import { SyncRkaSkpdKepalaUpsertSchema, SyncRkaSkpdUpsertSchema } from './rka-skpd.validator';

export const syncRkaSkpdFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaSkpdUpsertSchema, 'Sinkronisasi Data RKA SKPD dari SIPD'),
	authMiddleware({ prnc_rka_skpd: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSkpdFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSkpdKepalaFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaSkpdKepalaUpsertSchema, 'Sinkronisasi Data RKA SKPD Kepala dari SIPD'),
	authMiddleware({ prnc_rka_skpd: ['update'] }),
	async (c) => {
		const items = c.req.valid('json');
		const result = await syncRkaSkpdKepalaFromSipd(items);
		return c.json(result);
	}
);
