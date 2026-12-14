import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaGiat,
	getRkaGiatById,
	getRkaGiatCount,
	getRkaGiatList,
	modifyRkaGiat,
	removeRkaGiat
} from './rka-kegiatan.service';
import {
	RkaGiatCountSchema,
	RkaGiatCreateSchema,
	RkaGiatListQuerySchema,
	RkaGiatParamSchema,
	RkaGiatUpdateSchema
} from './rka-kegiatan.validator';

export const getRkaGiatListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['list'] }),
	zValidator('query', RkaGiatListQuerySchema, 'Mendapatkan Daftar Perencanaan RKA Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaGiatList(query);
		return c.json(result);
	}
);

export const getRkaGiatCountHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['list'] }),
	zValidator('query', RkaGiatCountSchema, 'Mendapatkan total Perencanaan RKA Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaGiatCount(query);
		return c.json(result);
	}
);

export const getRkaGiatByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['get'] }),
	zValidator('param', RkaGiatParamSchema, 'Mendapatkan Detail Perencanaan RKA Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaGiatById(id);
		return c.json(result);
	}
);

export const createRkaGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['create'] }),
	zValidator('json', RkaGiatCreateSchema, 'Membuat Perencanaan RKA Kegiatan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaGiat(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['update'] }),
	zValidator('param', RkaGiatParamSchema, 'Memperbarui Perencanaan RKA Kegiatan'),
	zValidator('json', RkaGiatUpdateSchema, 'Memperbarui Perencanaan RKA Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaGiat(id, data, session);
		return c.json(result);
	}
);

export const removeRkaGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_giat: ['delete'] }),
	zValidator('param', RkaGiatParamSchema, 'Menghapus Perencanaan RKA Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaGiat(id);
		return c.json(result);
	}
);
