import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSumberDana,
	getSumberDanaById,
	getSumberDanaCount,
	getSumberDanaList,
	modifySumberDana,
	removeSumberDana
} from './sumber-dana.service';
import {
	SumberDanaCountSchema,
	SumberDanaCreateSchema,
	SumberDanaListQuerySchema,
	SumberDanaParamSchema,
	SumberDanaUpdateSchema
} from './sumber-dana.validator';

export const getSumberDanaListHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['list'] }),
	zValidator('query', SumberDanaListQuerySchema, 'Mendapatkan Daftar Sumber Dana Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSumberDanaList(query);
		return c.json(result);
	}
);

export const getSumberDanaCountHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['list'] }),
	zValidator('query', SumberDanaCountSchema, 'Mendapatkan total Sumber Dana Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSumberDanaCount(query);
		return c.json(result);
	}
);

export const getSumberDanaByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['get'] }),
	zValidator('param', SumberDanaParamSchema, 'Mendapatkan Detail Sumber Dana Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSumberDanaById(id);
		return c.json(result);
	}
);

export const createSumberDanaHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['create'] }),
	zValidator('json', SumberDanaCreateSchema, 'Membuat Sumber Dana Perencanaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSumberDana(data, session);
		return c.json(result, 201);
	}
);

export const modifySumberDanaHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['update'] }),
	zValidator('param', SumberDanaParamSchema, 'Memperbarui Sumber Dana Perencanaan'),
	zValidator('json', SumberDanaUpdateSchema, 'Memperbarui Sumber Dana Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifySumberDana(id, data, session);
		return c.json(result);
	}
);

export const removeSumberDanaHandler = factory.createHandlers(
	authMiddleware({ prnc_sumber_dana: ['delete'] }),
	zValidator('param', SumberDanaParamSchema, 'Menghapus Sumber Dana Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSumberDana(id);
		return c.json(result);
	}
);
