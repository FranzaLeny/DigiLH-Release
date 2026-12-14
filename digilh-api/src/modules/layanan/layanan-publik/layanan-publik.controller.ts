import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createLayananPublik,
	getLayananPublikById,
	getLayananPublikList,
	modifyLayananPublik,
	removeLayananPublik
} from './layanan-publik.service';
import {
	LayananPublikCreateSchema,
	LayananPublikParamSchema,
	LayananPublikQuerySchema,
	LayananPublikUpdateSchema
} from './layanan-publik.validator';

export const getLayananPublikListHandler = factory.createHandlers(
	authMiddleware({ layanan_publik: ['list'] }, false),
	zValidator('query', LayananPublikQuerySchema, 'Query daftar layanan publik'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;
		const result = await getLayananPublikList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getLayananPublikDetailHandler = factory.createHandlers(
	authMiddleware({ layanan_publik: ['get'] }, false),
	zValidator('param', LayananPublikParamSchema, 'Mendapatkan detail layanan publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getLayananPublikById(id);
		return c.json(result);
	}
);

export const createLayananPublikHandler = factory.createHandlers(
	authMiddleware({ layanan_publik: ['create'] }),
	zValidator('json', LayananPublikCreateSchema, 'Menambahkan layanan publik baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createLayananPublik({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const updateLayananPublikHandler = factory.createHandlers(
	authMiddleware({ layanan_publik: ['update'] }),
	zValidator('param', LayananPublikParamSchema, 'Parameter ID layanan publik'),
	zValidator('json', LayananPublikUpdateSchema, 'Memperbarui layanan publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyLayananPublik({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const deleteLayananPublikHandler = factory.createHandlers(
	authMiddleware({ layanan_publik: ['delete'] }),
	zValidator('param', LayananPublikParamSchema, 'Parameter ID layanan publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeLayananPublik(id);
		return c.json(result);
	}
);
