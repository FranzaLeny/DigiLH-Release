import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	PresensiHariLiburCreateSchema,
	PresensiHariLiburQuerySchema,
	PresensiHariLiburUpdateSchema,
	PresensiParamSchema
} from './presensi.validator';
import {
	createHariLibur,
	getHariLiburById,
	getHariLiburList,
	modifyHariLibur,
	removeHariLibur
} from './presensi-hari-libur.service';

export const getHariLiburListHandler = factory.createHandlers(
	authMiddleware({ presensi_hari_libur: ['list'] }),
	zValidator('query', PresensiHariLiburQuerySchema, 'Mencari daftar hari libur'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getHariLiburList(query);
		return c.json(result, 200);
	}
);

export const getHariLiburByIdHandler = factory.createHandlers(
	authMiddleware({ presensi_hari_libur: ['get'] }),
	zValidator('param', PresensiParamSchema, 'ID hari libur tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getHariLiburById(id);
		return c.json(result, 200);
	}
);

export const createHariLiburHandler = factory.createHandlers(
	authMiddleware({ presensi_hari_libur: ['create'] }),
	zValidator('json', PresensiHariLiburCreateSchema, 'Data hari libur tidak valid'),
	async (c) => {
		const body = c.req.valid('json');
		const user = c.get('session');
		const result = await createHariLibur(body, user);
		return c.json(result, 201);
	}
);

export const updateHariLiburHandler = factory.createHandlers(
	authMiddleware({ presensi_hari_libur: ['update'] }),
	zValidator('param', PresensiParamSchema, 'ID hari libur tidak valid'),
	zValidator('json', PresensiHariLiburUpdateSchema, 'Data pembaruan tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const user = c.get('session');
		const result = await modifyHariLibur(id, body, user);
		return c.json(result, 200);
	}
);

export const deleteHariLiburHandler = factory.createHandlers(
	authMiddleware({ presensi_hari_libur: ['delete'] }),
	zValidator('param', PresensiParamSchema, 'ID hari libur tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeHariLibur(id);
		return c.json(result, 200);
	}
);
