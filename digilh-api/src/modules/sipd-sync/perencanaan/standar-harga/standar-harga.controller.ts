import factory from '@core/lib/hono/factory';
import { zValidator } from '@core/middlewares/zod-validator';
import { authMiddleware } from '@/core/middlewares/auth';

import { syncMapStandarHargaAkunFromSipd, syncStandarHargaFromSipd } from './standar-harga.service';
import {
	SyncMapStandarHargaAkunUpsertSchema,
	SyncStandarHargaUpsertSchema
} from './standar-harga.validator';

export const syncStandarHargaFromSipdHandler = factory.createHandlers(
	zValidator('json', SyncStandarHargaUpsertSchema, 'Sinkronisasi Data Standar Harga dari SIPD'),
	authMiddleware({ prnc_standar_harga: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncStandarHargaFromSipd(items, session);
		return c.json(result);
	}
);

export const syncMapStandarHargaAkunFromSipdHandler = factory.createHandlers(
	zValidator(
		'json',
		SyncMapStandarHargaAkunUpsertSchema,
		'Sinkronisasi Data Mapping Standar Harga Akun dari SIPD'
	),
	authMiddleware({ prnc_standar_harga: ['update'] }),
	async (c) => {
		const session = c.get('session');
		const items = c.req.valid('json');
		const result = await syncMapStandarHargaAkunFromSipd(items, session);
		return c.json(result);
	}
);
