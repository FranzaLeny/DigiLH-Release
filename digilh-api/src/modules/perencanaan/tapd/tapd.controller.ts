import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	assignTapdToRkaSkpd,
	createTapd,
	getTapdAnggotaList,
	getTapdById,
	getTapdList,
	modifyTapd,
	removeTapd
} from './tapd.service';
import {
	TapdAnggotaListQuerySchema,
	TapdAssignSchema,
	TapdCreateSchema,
	TapdListQuerySchema,
	TapdParamSchema,
	TapdUpdateSchema
} from './tapd.validator';

export const getTapdListHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['list'] }),
	zValidator('query', TapdListQuerySchema, 'Mendapatkan Daftar TAPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getTapdList(query);
		return c.json(result);
	}
);

export const getTapdAnggotaListHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['list'] }),
	zValidator('query', TapdAnggotaListQuerySchema, 'Mendapatkan Daftar Anggota TAPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getTapdAnggotaList(query);
		return c.json(result);
	}
);

export const getTapdByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['get'] }),
	zValidator('param', TapdParamSchema, 'Mendapatkan Detail TAPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getTapdById(id);
		return c.json(result);
	}
);

export const createTapdHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['create'] }),
	zValidator('json', TapdCreateSchema, 'Membuat TAPD'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createTapd(data, session);
		return c.json(result, 201);
	}
);

export const modifyTapdHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['update'] }),
	zValidator('param', TapdParamSchema, 'Memperbarui TAPD'),
	zValidator('json', TapdUpdateSchema, 'Memperbarui TAPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyTapd(id, data, session);
		return c.json(result);
	}
);

export const removeTapdHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['delete'] }),
	zValidator('param', TapdParamSchema, 'Menghapus TAPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeTapd(id);
		return c.json(result);
	}
);

export const assignTapdToRkaSkpdHandler = factory.createHandlers(
	authMiddleware({ prnc_tapd: ['update'] }),
	zValidator('json', TapdAssignSchema, 'Memetakan TAPD ke SKPD'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await assignTapdToRkaSkpd(data, session);
		return c.json(result);
	}
);
