import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncRkaSubGiatRinciKetFromSipd } from './rka-sub-kegiatan-rinci-ket.service';
import { SyncRkaSubGiatRinciKetUpsertSchema } from './rka-sub-kegiatan-rinci-ket.validator';

export const syncRkaSubGiatRinciKetFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatRinciKetUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Rinci Keterangan dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatRinciKetFromSipd(items, session);
		return c.json(result);
	}
);
