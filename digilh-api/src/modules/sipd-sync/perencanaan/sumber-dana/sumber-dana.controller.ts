import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncMapSumberDanaTahunFromSipd, syncSumberDanaFromSipd } from './sumber-dana.service';
import {
	SyncMapSumberDanaTahunUpsertSchema,
	SyncSumberDanaUpsertSchema
} from './sumber-dana.validator';

export const syncSumberDanaFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncSumberDanaUpsertSchema, 'Sinkronisasi Data Sumber Dana dari SIPD'),
	authMiddleware({ prnc_sumber_dana: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncSumberDanaFromSipd(items, session);
		return c.json(result);
	}
);

export const syncMapSumberDanaTahunFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncMapSumberDanaTahunUpsertSchema,
		'Sinkronisasi Data Mapping Sumber Dana Tahun dari SIPD'
	),
	authMiddleware({ prnc_sumber_dana: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncMapSumberDanaTahunFromSipd(items, session);
		return c.json(result);
	}
);
