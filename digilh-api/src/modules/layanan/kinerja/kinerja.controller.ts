import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createKinerja,
	getKinerjaById,
	getKinerjaList,
	modifyKinerja,
	removeKinerja
} from './kinerja.service';
import {
	kinerjaCreateSchema,
	kinerjaParamSchema,
	kinerjaQuerySchema,
	kinerjaUpdateSchema
} from './kinerja.validator';

export const getKinerjaListHandler = factory.createHandlers(
	authMiddleware({ kinerja: ['list'] }, false),
	zValidator('query', kinerjaQuerySchema, 'Query indikator kinerja'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getKinerjaList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getKinerjaDetailHandler = factory.createHandlers(
	authMiddleware({ kinerja: ['get'] }, false),
	zValidator('param', kinerjaParamSchema, 'Parameter ID Indikator Kinerja'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getKinerjaById(id);
		return c.json(result);
	}
);

export const createKinerjaHandler = factory.createHandlers(
	authMiddleware({ kinerja: ['create'] }),
	zValidator('json', kinerjaCreateSchema, 'Menambahkan indikator kinerja baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createKinerja({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyKinerjaHandler = factory.createHandlers(
	authMiddleware({ kinerja: ['update'] }),
	zValidator('param', kinerjaParamSchema, 'Parameter ID Indikator Kinerja'),
	zValidator('json', kinerjaUpdateSchema, 'Memperbarui indikator kinerja'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyKinerja({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removeKinerjaHandler = factory.createHandlers(
	authMiddleware({ kinerja: ['delete'] }),
	zValidator('param', kinerjaParamSchema, 'Parameter ID Indikator Kinerja'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeKinerja(id);
		return c.json(result);
	}
);
