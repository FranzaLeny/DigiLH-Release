import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncDpaRegisterFromSipd } from './dpa-register.service';
import { SyncDpaRegisterUpsertSchema } from './dpa-register.validator';

export const syncDpaRegisterFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncDpaRegisterUpsertSchema, 'Sinkronisasi Data DPA Register dari SIPD'),
	authMiddleware({ syncSipd: ['keuangan'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncDpaRegisterFromSipd(items, session);
		return c.json(result);
	}
);
