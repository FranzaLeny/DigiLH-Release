import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	PresensiAbsenCreateSchema,
	PresensiAbsenPegawaiQuerySchema,
	PresensiAbsenQuerySchema,
	PresensiAbsenUpdateSchema,
	PresensiParamSchema
} from './presensi.validator';
import {
	createAbsen,
	getAbsenById,
	getAbsenList,
	getAbsenListByPegawai,
	modifyAbsen,
	removeAbsen
} from './presensi-absen.service';

export const getAbsenListHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['listOwned'] }),
	zValidator('query', PresensiAbsenQuerySchema, 'Mencari daftar absen'),
	async (c) => {
		const query = c.req.valid('query');
		const sessionUser = c.get('session');
		const result = await getAbsenList(query, sessionUser);
		return c.json(result, 200);
	}
);

export const getAbsenByIdHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['getOwned'] }),
	zValidator('param', PresensiParamSchema, 'ID absen tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const sessionUser = c.get('session');
		const result = await getAbsenById(id, sessionUser);
		return c.json(result, 200);
	}
);

export const createAbsenHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['createOwned'] }),
	zValidator('json', PresensiAbsenCreateSchema, 'Data absen tidak valid'),
	async (c) => {
		const body = c.req.valid('json');
		const user = c.get('session');
		const result = await createAbsen(body, user);
		return c.json(result, 201);
	}
);

export const updateAbsenHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['update'] }),
	zValidator('param', PresensiParamSchema, 'ID absen tidak valid'),
	zValidator('json', PresensiAbsenUpdateSchema, 'Data pembaruan absen tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const user = c.get('session');
		const result = await modifyAbsen(id, body, user);
		return c.json(result, 200);
	}
);

export const deleteAbsenHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['delete'] }),
	zValidator('param', PresensiParamSchema, 'ID absen tidak valid'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeAbsen(id);
		return c.json(result, 200);
	}
);

export const getAbsenListByPegawaiHandler = factory.createHandlers(
	authMiddleware({ presensi_absen: ['listOwned'] }),
	zValidator('query', PresensiAbsenPegawaiQuerySchema, 'Mengambil daftar absen pegawai'),
	async (c) => {
		const query = c.req.valid('query');
		const sessionUser = c.get('session');
		const result = await getAbsenListByPegawai(query, sessionUser);
		return c.json(result, 200);
	}
);
