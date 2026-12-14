import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaSubGiatRinci,
	getRkaSubGiatRinciById,
	getRkaSubGiatRinciList,
	modifyRkaSubGiatRinci,
	removeRkaSubGiatRinci
} from './rka-sub-kegiatan-rinci.service';
import {
	RkaSubGiatRinciCreateSchema,
	RkaSubGiatRinciListQuerySchema,
	RkaSubGiatRinciParamSchema,
	RkaSubGiatRinciUpdateSchema
} from './rka-sub-kegiatan-rinci.validator';

export const getRkaSubGiatRinciListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['list'] }),
	zValidator('query', RkaSubGiatRinciListQuerySchema, 'Mendapatkan Daftar Rincian RKA Sub Kegiatan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSubGiatRinciList(query);
		return c.json(result);
	}
);

export const getRkaSubGiatRinciByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['get'] }),
	zValidator('param', RkaSubGiatRinciParamSchema, 'Mendapatkan Detail Rincian RKA Sub Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaSubGiatRinciById(id);
		return c.json(result);
	}
);

export const createRkaSubGiatRinciHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['create'] }),
	zValidator('json', RkaSubGiatRinciCreateSchema, 'Membuat Rincian RKA Sub Kegiatan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaSubGiatRinci(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaSubGiatRinciHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	zValidator('param', RkaSubGiatRinciParamSchema, 'Memperbarui Rincian RKA Sub Kegiatan'),
	zValidator('json', RkaSubGiatRinciUpdateSchema, 'Memperbarui Rincian RKA Sub Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaSubGiatRinci(id, data, session);
		return c.json(result);
	}
);

export const removeRkaSubGiatRinciHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['delete'] }),
	zValidator('param', RkaSubGiatRinciParamSchema, 'Menghapus Rincian RKA Sub Kegiatan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaSubGiatRinci(id);
		return c.json(result);
	}
);
