import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createAkun,
	getAkunById,
	getAkunCount,
	getAkunList,
	modifyAkun,
	removeAkun
} from './akun.service';
import {
	AkunCountSchema,
	AkunCreateSchema,
	AkunListQuerySchema,
	AkunParamSchema,
	AkunUpdateSchema
} from './akun.validator';

export const getAkunListHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['list'] }),
	zValidator('query', AkunListQuerySchema, 'Mendapatkan Daftar Akun Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getAkunList(query);
		return c.json(result);
	}
);

export const getAkunCountHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['list'] }),
	zValidator('query', AkunCountSchema, 'Mendapatkan total Akun Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getAkunCount(query);
		return c.json(result);
	}
);

export const getAkunByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['get'] }),
	zValidator('param', AkunParamSchema, 'Mendapatkan Detail Akun Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getAkunById(id);
		return c.json(result);
	}
);

export const createAkunHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['create'] }),
	zValidator('json', AkunCreateSchema, 'Membuat Akun Perencanaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createAkun(data, session);
		return c.json(result, 201);
	}
);

export const modifyAkunHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['update'] }),
	zValidator('param', AkunParamSchema, 'Memperbarui Akun Perencanaan'),
	zValidator('json', AkunUpdateSchema, 'Memperbarui Akun Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyAkun(id, data, session);
		return c.json(result);
	}
);

export const removeAkunHandler = factory.createHandlers(
	authMiddleware({ prnc_akun: ['delete'] }),
	zValidator('param', AkunParamSchema, 'Menghapus Akun Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeAkun(id);
		return c.json(result);
	}
);
