import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import {
	syncRkaGiatCapaianFromSipd,
	syncRkaGiatFromSipd,
	syncRkaGiatHasilFromSipd,
	syncRkaGiatOutputFromSipd
} from './rka-kegiatan.service';
import {
	SyncRkaGiatCapaianUpsertSchema,
	SyncRkaGiatHasilUpsertSchema,
	SyncRkaGiatOutputUpsertSchema,
	SyncRkaGiatUpsertSchema
} from './rka-kegiatan.validator';

export const syncRkaGiatFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaGiatUpsertSchema, 'Sinkronisasi Data RKA Kegiatan dari SIPD'),
	authMiddleware({ prnc_rka_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaGiatFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaGiatCapaianFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaGiatCapaianUpsertSchema,
		'Sinkronisasi Data RKA Kegiatan Capaian dari SIPD'
	),
	authMiddleware({ prnc_rka_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaGiatCapaianFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaGiatHasilFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaGiatHasilUpsertSchema, 'Sinkronisasi Data RKA Kegiatan Hasil dari SIPD'),
	authMiddleware({ prnc_rka_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaGiatHasilFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaGiatOutputFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaGiatOutputUpsertSchema,
		'Sinkronisasi Data RKA Kegiatan Output dari SIPD'
	),
	authMiddleware({ prnc_rka_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaGiatOutputFromSipd(items, session);
		return c.json(result);
	}
);
