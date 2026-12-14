import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createPegawai,
	getPegawaiById,
	getPegawaiCount,
	getPegawaiList,
	modifyPegawai,
	removePegawai
} from './pegawai.service';
import {
	PaginationSchema,
	PegawaiCountSchema,
	PegawaiCreateSchema,
	PegawaiParamSchema,
	PegawaiUpdateSchema
} from './pegawai.validator';

export const getPegawaiListHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Pegawai'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPegawaiList(query);
		return c.json(result);
	}
);

export const getPegawaiCountHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['list'] }),
	zValidator('query', PegawaiCountSchema, 'Mendapatkan total Pegawai'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPegawaiCount(query);
		return c.json(result);
	}
);

export const getPegawaiByIdHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['get'] }),
	zValidator('param', PegawaiParamSchema, 'Mendapatkan detail Pegawai'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getPegawaiById(id);
		return c.json(result);
	}
);

export const createPegawaiHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['create'] }),
	zValidator('json', PegawaiCreateSchema, 'Membuat Pegawai'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createPegawai(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifyPegawaiHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['update'] }),
	zValidator('param', PegawaiParamSchema, 'Memperbarui Pegawai'),
	zValidator('json', PegawaiUpdateSchema, 'Memperbarui Pegawai'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');

		const result = await modifyPegawai(id, data, userId);
		return c.json(result);
	}
);

export const removePegawaiHandler = factory.createHandlers(
	authMiddleware({ pegawai: ['delete'] }),
	zValidator('param', PegawaiParamSchema, 'Menghapus Pegawai'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removePegawai(id);
		return c.json(result);
	}
);
