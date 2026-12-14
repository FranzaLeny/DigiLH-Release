import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import {
	syncRkaSubGiatDanaFromSipd,
	syncRkaSubGiatFromSipd,
	syncRkaSubGiatLabelFromSipd,
	syncRkaSubGiatLokasiFromSipd,
	syncRkaSubGiatOutputFromSipd,
	syncRkaSubGiatTagFromSipd
} from './rka-sub-kegiatan.service';
import {
	SyncRkaSubGiatDanaUpsertSchema,
	SyncRkaSubGiatLabelUpsertSchema,
	SyncRkaSubGiatLokasiUpsertSchema,
	SyncRkaSubGiatOutputUpsertSchema,
	SyncRkaSubGiatTagUpsertSchema,
	SyncRkaSubGiatUpsertSchema
} from './rka-sub-kegiatan.validator';

export const syncRkaSubGiatFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncRkaSubGiatUpsertSchema, 'Sinkronisasi Data RKA Sub Kegiatan dari SIPD'),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSubGiatDanaFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatDanaUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Dana dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatDanaFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSubGiatLabelFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatLabelUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Label dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatLabelFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSubGiatLokasiFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatLokasiUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Lokasi dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatLokasiFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSubGiatOutputFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatOutputUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Output dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatOutputFromSipd(items, session);
		return c.json(result);
	}
);

export const syncRkaSubGiatTagFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncRkaSubGiatTagUpsertSchema,
		'Sinkronisasi Data RKA Sub Kegiatan Tag dari SIPD'
	),
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncRkaSubGiatTagFromSipd(items, session);
		return c.json(result);
	}
);
