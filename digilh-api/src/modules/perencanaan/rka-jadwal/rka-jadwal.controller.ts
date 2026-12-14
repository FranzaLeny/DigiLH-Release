import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createRkaJadwal,
	getRkaJadwalActive,
	getRkaJadwalById,
	getRkaJadwalCount,
	getRkaJadwalList,
	modifyRkaJadwal,
	removeRkaJadwal
} from './rka-jadwal.service';
import {
	RkaJadwalActiveQuerySchema,
	RkaJadwalCountSchema,
	RkaJadwalCreateSchema,
	RkaJadwalListQuerySchema,
	RkaJadwalParamSchema,
	RkaJadwalUpdateSchema
} from './rka-jadwal.validator';

export const getRkaJadwalListHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['list'] }),
	zValidator('query', RkaJadwalListQuerySchema, 'Mendapatkan Daftar Jadwal RKA'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaJadwalList(query);
		return c.json(result);
	}
);

export const getRkaJadwalCountHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['list'] }),
	zValidator('query', RkaJadwalCountSchema, 'Mendapatkan total Jadwal RKA'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaJadwalCount(query);
		return c.json(result);
	}
);

export const getRkaJadwalByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['get'] }),
	zValidator('param', RkaJadwalParamSchema, 'Mendapatkan Detail Jadwal RKA'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getRkaJadwalById(id);
		return c.json(result);
	}
);

export const createRkaJadwalHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['create'] }),
	zValidator('json', RkaJadwalCreateSchema, 'Membuat Jadwal RKA'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createRkaJadwal(data, session);
		return c.json(result, 201);
	}
);

export const modifyRkaJadwalHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['update'] }),
	zValidator('param', RkaJadwalParamSchema, 'Memperbarui Jadwal RKA'),
	zValidator('json', RkaJadwalUpdateSchema, 'Memperbarui Jadwal RKA'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyRkaJadwal(id, data, session);
		return c.json(result);
	}
);

export const removeRkaJadwalHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['delete'] }),
	zValidator('param', RkaJadwalParamSchema, 'Menghapus Jadwal RKA'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeRkaJadwal(id);
		return c.json(result);
	}
);

export const getRkaJadwalActiveHandler = factory.createHandlers(
	authMiddleware({ prnc_rka_jadwal: ['get'] }),
	zValidator('query', RkaJadwalActiveQuerySchema, 'Mendapatkan Jadwal RKA Aktif'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getRkaJadwalActive(query);
		return c.json(result);
	}
);
