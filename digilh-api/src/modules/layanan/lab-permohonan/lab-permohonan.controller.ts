import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createPermohonan,
	getPermohonanById,
	getPermohonanList,
	modifyPermohonan,
	removePermohonan
} from './lab-permohonan.service';
import {
	labPermohonanCreateSchema,
	labPermohonanParamSchema,
	labPermohonanQuerySchema,
	labPermohonanUpdateSchema
} from './lab-permohonan.validator';

export const getPermohonanListHandler = factory.createHandlers(
	authMiddleware({ lab_permohonan: ['list'] }),
	zValidator('query', labPermohonanQuerySchema, 'Query daftar permohonan pengujian laboratorium'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getPermohonanList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getPermohonanDetailHandler = factory.createHandlers(
	authMiddleware({ lab_permohonan: ['get'] }),
	zValidator('param', labPermohonanParamSchema, 'Parameter ID permohonan pengujian'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getPermohonanById(id);
		return c.json(result);
	}
);

export const createPermohonanHandler = factory.createHandlers(
	authMiddleware({ lab_permohonan: ['create'] }),
	zValidator('json', labPermohonanCreateSchema, 'Menambahkan permohonan pengujian baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createPermohonan({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyPermohonanHandler = factory.createHandlers(
	authMiddleware({ lab_permohonan: ['update'] }),
	zValidator('param', labPermohonanParamSchema, 'Parameter ID permohonan pengujian'),
	zValidator('json', labPermohonanUpdateSchema, 'Memperbarui permohonan pengujian'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPermohonan({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removePermohonanHandler = factory.createHandlers(
	authMiddleware({ lab_permohonan: ['delete'] }),
	zValidator('param', labPermohonanParamSchema, 'Parameter ID permohonan pengujian'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removePermohonan(id);
		return c.json(result);
	}
);
