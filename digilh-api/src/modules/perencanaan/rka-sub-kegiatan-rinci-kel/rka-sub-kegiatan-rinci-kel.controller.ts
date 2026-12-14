import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaSubGiatRinciKelompok,
	getRkaSubGiatRinciKelompokById,
	getRkaSubGiatRinciKelompokList,
	modifyRkaSubGiatRinciKelompok,
	removeRkaSubGiatRinciKelompok
} from './rka-sub-kegiatan-rinci-kel.service';
import {
	RkaSubGiatRinciKelompokCreateSchema,
	RkaSubGiatRinciKelompokListQuerySchema,
	RkaSubGiatRinciKelompokParamSchema,
	RkaSubGiatRinciKelompokUpdateSchema
} from './rka-sub-kegiatan-rinci-kel.validator';

export const getRkaSubGiatRinciKelompokListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['list'] }),
	zValidator(
		'query',
		RkaSubGiatRinciKelompokListQuerySchema,
		'Mendapatkan Daftar Kelompok Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSubGiatRinciKelompokList(query);
		return c.json(result);
	}
);

export const getRkaSubGiatRinciKelompokByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['get'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKelompokParamSchema,
		'Mendapatkan Detail Kelompok Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaSubGiatRinciKelompokById(id);
		return c.json(result);
	}
);

export const createRkaSubGiatRinciKelompokHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['create'] }),
	zValidator(
		'json',
		RkaSubGiatRinciKelompokCreateSchema,
		'Membuat Kelompok Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaSubGiatRinciKelompok(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaSubGiatRinciKelompokHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKelompokParamSchema,
		'Memperbarui Kelompok Rincian RKA Sub Kegiatan'
	),
	zValidator(
		'json',
		RkaSubGiatRinciKelompokUpdateSchema,
		'Memperbarui Kelompok Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaSubGiatRinciKelompok(id, data, session);
		return c.json(result);
	}
);

export const removeRkaSubGiatRinciKelompokHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['delete'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKelompokParamSchema,
		'Menghapus Kelompok Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaSubGiatRinciKelompok(id);
		return c.json(result);
	}
);
