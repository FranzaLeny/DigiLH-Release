import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaSubGiat,
	getRkaSubGiatById,
	getRkaSubGiatCount,
	getRkaSubGiatList,
	modifyRkaSubGiat,
	removeRkaSubGiat
} from './rka-sub-kegiatan.service';
import {
	RkaSubGiatCountSchema,
	RkaSubGiatCreateSchema,
	RkaSubGiatFindByIdParamsSchema,
	RkaSubGiatListQuerySchema,
	RkaSubGiatParamSchema,
	RkaSubGiatUpdateSchema
} from './rka-sub-kegiatan.validator';

export const getRkaSubGiatListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['list'] }),
	zValidator('query', RkaSubGiatListQuerySchema, 'Mendapatkan Daftar Perencanaan RKA Sub Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSubGiatList(query);
		return c.json(result);
	}
);

export const getRkaSubGiatCountHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['list'] }),
	zValidator('query', RkaSubGiatCountSchema, 'Mendapatkan total Perencanaan RKA Sub Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSubGiatCount(query);
		return c.json(result);
	}
);

export const getRkaSubGiatByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['get'] }),
	zValidator('param', RkaSubGiatParamSchema, 'Mendapatkan Detail Perencanaan RKA Sub Kegiatan'),
	zValidator(
		'query',
		RkaSubGiatFindByIdParamsSchema,
		'Mendapatkan Detail Perencanaan RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const query = c.req.valid('query');
		const result = await getRkaSubGiatById({ id, ...query });
		return c.json(result);
	}
);

export const createRkaSubGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['create'] }),
	zValidator('json', RkaSubGiatCreateSchema, 'Membuat Perencanaan RKA Sub Kegiatan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaSubGiat(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaSubGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	zValidator('param', RkaSubGiatParamSchema, 'Memperbarui Perencanaan RKA Sub Kegiatan'),
	zValidator('json', RkaSubGiatUpdateSchema, 'Memperbarui Perencanaan RKA Sub Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaSubGiat(id, data, session);
		return c.json(result);
	}
);

export const removeRkaSubGiatHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['delete'] }),
	zValidator('param', RkaSubGiatParamSchema, 'Menghapus Perencanaan RKA Sub Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaSubGiat(id);
		return c.json(result);
	}
);
