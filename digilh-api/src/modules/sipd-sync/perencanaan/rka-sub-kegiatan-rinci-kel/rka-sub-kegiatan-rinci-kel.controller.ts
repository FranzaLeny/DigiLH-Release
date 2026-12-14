import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaSubGiatRinciKelFromSipd } from './rka-sub-kegiatan-rinci-kel.service';
import { SyncRkaSubGiatRinciKelUpsertSchema } from './rka-sub-kegiatan-rinci-kel.validator';

export const syncRkaSubGiatRinciKelFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatRinciKelUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Rinci Kelompok dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatRinciKelFromSipd(items, session);
		return c.json(result);
	}
);
