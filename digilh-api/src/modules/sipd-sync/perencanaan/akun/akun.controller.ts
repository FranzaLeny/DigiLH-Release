import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncAkunFromSipd, syncMapAkunTahunFromSipd } from './akun.service';
import { SyncAkunUpsertSchema, SyncMapAkunTahunUpsertSchema } from './akun.validator';

export const syncAkunFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncAkunUpsertSchema, 'Sinkronisasi Data Akun dari SIPD'),
	authMiddleware({ prnc_akun: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncAkunFromSipd(items, session);
		return c.json(result);
	}
);

export const syncMapAkunTahunFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncMapAkunTahunUpsertSchema, 'Sinkronisasi Data Mapping Akun Tahun dari SIPD'),
	authMiddleware({ prnc_akun: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncMapAkunTahunFromSipd(items, session);

		return c.json(result);
	}
);
