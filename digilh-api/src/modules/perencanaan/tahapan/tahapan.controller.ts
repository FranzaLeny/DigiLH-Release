import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createTahapan,
	getTahapanById,
	getTahapanCount,
	getTahapanList,
	modifyTahapan,
	removeTahapan
} from './tahapan.service';
import {
	TahapanCountSchema,
	TahapanCreateSchema,
	TahapanListQuerySchema,
	TahapanParamSchema,
	TahapanUpdateSchema
} from './tahapan.validator';

export const getTahapanListHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['list'] }),
	zValidator('query', TahapanListQuerySchema, 'Mendapatkan Daftar Tahapan Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getTahapanList(query);
		return c.json(result);
	}
);

export const getTahapanCountHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['list'] }),
	zValidator('query', TahapanCountSchema, 'Mendapatkan total Tahapan Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getTahapanCount(query);
		return c.json(result);
	}
);

export const getTahapanByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['get'] }),
	zValidator('param', TahapanParamSchema, 'Mendapatkan Detail Tahapan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getTahapanById(id);
		return c.json(result);
	}
);

export const createTahapanHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['create'] }),
	zValidator('json', TahapanCreateSchema, 'Membuat Tahapan Perencanaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createTahapan(data, session);
		return c.json(result, 201);
	}
);

export const modifyTahapanHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['update'] }),
	zValidator('param', TahapanParamSchema, 'Memperbarui Tahapan Perencanaan'),
	zValidator('json', TahapanUpdateSchema, 'Memperbarui Tahapan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyTahapan(id, data, session.userId);
		return c.json(result);
	}
);

export const removeTahapanHandler = factory.createHandlers(
	authMiddleware({ prnc_tahapan: ['delete'] }),
	zValidator('param', TahapanParamSchema, 'Menghapus Tahapan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeTahapan(id);
		return c.json(result);
	}
);
