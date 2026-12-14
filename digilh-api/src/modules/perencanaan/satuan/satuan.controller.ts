import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSatuan,
	getSatuanById,
	getSatuanCount,
	getSatuanList,
	modifySatuan,
	removeSatuan
} from './satuan.service';
import {
	SatuanCountSchema,
	SatuanCreateSchema,
	SatuanListQuerySchema,
	SatuanParamSchema,
	SatuanUpdateSchema
} from './satuan.validator';

export const getSatuanListHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['list'] }),
	zValidator('query', SatuanListQuerySchema, 'Mendapatkan Daftar Satuan Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSatuanList(query);
		return c.json(result);
	}
);

export const getSatuanCountHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['list'] }),
	zValidator('query', SatuanCountSchema, 'Mendapatkan total Satuan Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSatuanCount(query);
		return c.json(result);
	}
);

export const getSatuanByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['get'] }),
	zValidator('param', SatuanParamSchema, 'Mendapatkan Detail Satuan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSatuanById(id);
		return c.json(result);
	}
);

export const createSatuanHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['create'] }),
	zValidator('json', SatuanCreateSchema, 'Membuat Satuan Perencanaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSatuan(data, session);
		return c.json(result, 201);
	}
);

export const modifySatuanHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['update'] }),
	zValidator('param', SatuanParamSchema, 'Memperbarui Satuan Perencanaan'),
	zValidator('json', SatuanUpdateSchema, 'Memperbarui Satuan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifySatuan(id, data, session.userId);
		return c.json(result);
	}
);

export const removeSatuanHandler = factory.createHandlers(
	authMiddleware({ prnc_satuan: ['delete'] }),
	zValidator('param', SatuanParamSchema, 'Menghapus Satuan Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSatuan(id);
		return c.json(result);
	}
);
