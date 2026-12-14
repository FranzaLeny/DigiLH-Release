import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaPendapatan,
	getRkaPendapatanById,
	getRkaPendapatanList,
	modifyRkaPendapatan,
	removeRkaPendapatan
} from './rka-pendapatan.service';
import {
	RkaPendapatanCreateSchema,
	RkaPendapatanListQuerySchema,
	RkaPendapatanParamSchema,
	RkaPendapatanUpdateSchema
} from './rka-pendapatan.validator';

export const getRkaPendapatanListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['list'] }),
	zValidator('query', RkaPendapatanListQuerySchema, 'Mendapatkan Daftar RKA Pendapatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaPendapatanList(query);
		return c.json(result);
	}
);

export const getRkaPendapatanByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['get'] }),
	zValidator('param', RkaPendapatanParamSchema, 'Mendapatkan RKA Pendapatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaPendapatanById(id);
		return c.json(result);
	}
);

export const createRkaPendapatanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['create'] }),
	zValidator('json', RkaPendapatanCreateSchema, 'Membuat RKA Pendapatan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaPendapatan(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaPendapatanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['update'] }),
	zValidator('param', RkaPendapatanParamSchema, 'Memperbarui RKA Pendapatan'),
	zValidator('json', RkaPendapatanUpdateSchema, 'Memperbarui RKA Pendapatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaPendapatan(id, data, session);
		return c.json(result);
	}
);

export const removeRkaPendapatanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pendapatan: ['delete'] }),
	zValidator('param', RkaPendapatanParamSchema, 'Menghapus RKA Pendapatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaPendapatan(id);
		return c.json(result);
	}
);
