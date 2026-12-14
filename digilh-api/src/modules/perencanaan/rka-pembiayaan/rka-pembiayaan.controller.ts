import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaPembiayaan,
	getRkaPembiayaanById,
	getRkaPembiayaanList,
	modifyRkaPembiayaan,
	removeRkaPembiayaan
} from './rka-pembiayaan.service';
import {
	RkaPembiayaanCreateSchema,
	RkaPembiayaanListQuerySchema,
	RkaPembiayaanParamSchema,
	RkaPembiayaanUpdateSchema
} from './rka-pembiayaan.validator';

export const getRkaPembiayaanListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pembiayaan: ['list'] }),
	zValidator('query', RkaPembiayaanListQuerySchema, 'Mendapatkan Daftar RKA Pembiayaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaPembiayaanList(query);
		return c.json(result);
	}
);

export const getRkaPembiayaanByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pembiayaan: ['get'] }),
	zValidator('param', RkaPembiayaanParamSchema, 'Mendapatkan Detail RKA Pembiayaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaPembiayaanById(id);
		return c.json(result);
	}
);

export const createRkaPembiayaanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pembiayaan: ['create'] }),
	zValidator('json', RkaPembiayaanCreateSchema, 'Membuat RKA Pembiayaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaPembiayaan(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaPembiayaanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pembiayaan: ['update'] }),
	zValidator('param', RkaPembiayaanParamSchema, 'Memperbarui RKA Pembiayaan'),
	zValidator('json', RkaPembiayaanUpdateSchema, 'Memperbarui RKA Pembiayaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaPembiayaan(id, data, session);
		return c.json(result);
	}
);

export const removeRkaPembiayaanHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_pembiayaan: ['delete'] }),
	zValidator('param', RkaPembiayaanParamSchema, 'Menghapus RKA Pembiayaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaPembiayaan(id);
		return c.json(result);
	}
);
