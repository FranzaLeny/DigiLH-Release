import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createTitikPantau,
	getTitikPantauById,
	getTitikPantauList,
	modifyTitikPantau,
	removeTitikPantau
} from './lab-titik-pantau.service';
import {
	labTitikPantauCreateSchema,
	labTitikPantauParamSchema,
	labTitikPantauQuerySchema,
	labTitikPantauUpdateSchema
} from './lab-titik-pantau.validator';

export const getTitikPantauListHandler = factory.createHandlers(
	authMiddleware({ lab_titik_pantau: ['list'] }),
	zValidator('query', labTitikPantauQuerySchema, 'Query daftar titik pantau laboratorium'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getTitikPantauList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getTitikPantauDetailHandler = factory.createHandlers(
	authMiddleware({ lab_titik_pantau: ['get'] }),
	zValidator('param', labTitikPantauParamSchema, 'Parameter ID titik pantau laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getTitikPantauById(id);
		return c.json(result);
	}
);

export const createTitikPantauHandler = factory.createHandlers(
	authMiddleware({ lab_titik_pantau: ['create'] }),
	zValidator('json', labTitikPantauCreateSchema, 'Menambahkan titik pantau laboratorium baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createTitikPantau({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyTitikPantauHandler = factory.createHandlers(
	authMiddleware({ lab_titik_pantau: ['update'] }),
	zValidator('param', labTitikPantauParamSchema, 'Parameter ID titik pantau laboratorium'),
	zValidator('json', labTitikPantauUpdateSchema, 'Memperbarui titik pantau laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyTitikPantau({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removeTitikPantauHandler = factory.createHandlers(
	authMiddleware({ lab_titik_pantau: ['delete'] }),
	zValidator('param', labTitikPantauParamSchema, 'Parameter ID titik pantau laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeTitikPantau(id);
		return c.json(result);
	}
);
