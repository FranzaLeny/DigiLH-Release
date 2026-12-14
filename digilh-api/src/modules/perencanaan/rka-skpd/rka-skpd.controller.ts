import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaSkpdKepala,
	getRkaSkpdById,
	getRkaSkpdKepalaList,
	getRkaSkpdList,
	modifyRkaSkpd,
	modifyRkaSkpdKepala
} from './rka-skpd.service';
import {
	RkaSkpdKepalaCreateSchema,
	RkaSkpdKepalaGetQuerySchema,
	RkaSkpdKepalaUpdateSchema,
	RkaSkpdListQuerySchema,
	RkaSkpdParamSchema,
	RkaSkpdUpdateSchema
} from './rka-skpd.validator';

export const getRkaSkpdListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['list'] }),
	zValidator('query', RkaSkpdListQuerySchema, 'Mendapatkan Daftar RKA SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaSkpdList(query);
		return c.json(result);
	}
);

export const getRkaSkpdByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['get'] }),
	zValidator('param', RkaSkpdParamSchema, 'Mendapatkan Detail RKA SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaSkpdById(id);
		return c.json(result);
	}
);

export const modifyRkaSkpdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['update'] }),
	zValidator('param', RkaSkpdParamSchema, 'Memperbarui RKA SKPD'),
	zValidator('json', RkaSkpdUpdateSchema, 'Memperbarui RKA SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaSkpd(id, data, session);
		return c.json(result);
	}
);

export const createRkaSkpdKepalaHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['update'] }),
	zValidator('param', RkaSkpdParamSchema, 'Mendapatkan ID RKA SKPD'),
	zValidator('json', RkaSkpdKepalaCreateSchema, 'Menambah Kepala SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const result = await createRkaSkpdKepala(id, data);
		return c.json(result, 200);
	}
);

export const modifyRkaSkpdKepalaHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['update'] }),
	zValidator('param', RkaSkpdParamSchema, 'Mendapatkan ID Kepala SKPD'),
	zValidator('json', RkaSkpdKepalaUpdateSchema, 'Memperbarui Kepala SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const result = await modifyRkaSkpdKepala(id, data);
		return c.json(result, 200);
	}
);

export const getRkaSkpdKepalaHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_skpd: ['get'] }),
	zValidator('param', RkaSkpdParamSchema, 'Mendapatkan ID RKA SKPD'),
	zValidator('query', RkaSkpdKepalaGetQuerySchema, 'Mendapatkan Daftar Kepala SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const query = c.req.valid('query');
		const result = await getRkaSkpdKepalaList(id, query);
		return c.json(result, 200);
	}
);
