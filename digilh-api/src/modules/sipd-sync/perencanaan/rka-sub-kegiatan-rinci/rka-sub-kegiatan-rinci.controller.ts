import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaSubGiatRinciFromSipd } from './rka-sub-kegiatan-rinci.service';
import { SyncRkaSubGiatRinciUpsertSchema } from './rka-sub-kegiatan-rinci.validator';

export const syncRkaSubGiatRinciFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatRinciUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Rinci dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatRinciFromSipd(items, session);
		return c.json(result);
	}
);
