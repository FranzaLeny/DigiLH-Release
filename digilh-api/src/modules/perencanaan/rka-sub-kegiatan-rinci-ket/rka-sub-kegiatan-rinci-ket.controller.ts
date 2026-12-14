import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaSubGiatRinciKet,
	getRkaSubGiatRinciKetById,
	getRkaSubGiatRinciKetList,
	modifyRkaSubGiatRinciKet,
	removeRkaSubGiatRinciKet
} from './rka-sub-kegiatan-rinci-ket.service';
import {
	RkaSubGiatRinciKetCreateSchema,
	RkaSubGiatRinciKetListQuerySchema,
	RkaSubGiatRinciKetParamSchema,
	RkaSubGiatRinciKetUpdateSchema
} from './rka-sub-kegiatan-rinci-ket.validator';

export const getRkaSubGiatRinciKetListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['list'] }),
	zValidator(
		'query',
		RkaSubGiatRinciKetListQuerySchema,
		'Mendapatkan Daftar Keterangan Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSubGiatRinciKetList(query);
		return c.json(result);
	}
);

export const getRkaSubGiatRinciKetByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['get'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKetParamSchema,
		'Mendapatkan Detail Keterangan Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaSubGiatRinciKetById(id);
		return c.json(result);
	}
);

export const createRkaSubGiatRinciKetHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['create'] }),
	zValidator('json', RkaSubGiatRinciKetCreateSchema, 'Membuat Keterangan Rincian RKA Sub Kegiatan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaSubGiatRinciKet(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaSubGiatRinciKetHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['update'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKetParamSchema,
		'Memperbarui Keterangan Rincian RKA Sub Kegiatan'
	),
	zValidator(
		'json',
		RkaSubGiatRinciKetUpdateSchema,
		'Memperbarui Keterangan Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaSubGiatRinciKet(id, data, session);
		return c.json(result);
	}
);

export const removeRkaSubGiatRinciKetHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_sub_giat: ['delete'] }),
	zValidator(
		'param',
		RkaSubGiatRinciKetParamSchema,
		'Menghapus Keterangan Rincian RKA Sub Kegiatan'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaSubGiatRinciKet(id);
		return c.json(result);
	}
);
