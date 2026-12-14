import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createStandarHarga,
	getStandarHargaById,
	getStandarHargaCount,
	getStandarHargaList,
	modifyStandarHarga,
	removeStandarHarga
} from './standar-harga.service';
import {
	StandarHargaCountSchema,
	StandarHargaCreateSchema,
	StandarHargaListQuerySchema,
	StandarHargaParamSchema,
	StandarHargaUpdateSchema
} from './standar-harga.validator';

export const getStandarHargaListHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['list'] }),
	zValidator('query', StandarHargaListQuerySchema, 'Mendapatkan Daftar Standar Harga Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getStandarHargaList(query);
		return c.json(result);
	}
);

export const getStandarHargaCountHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['list'] }),
	zValidator('query', StandarHargaCountSchema, 'Mendapatkan total Standar Harga Perencanaan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getStandarHargaCount(query);
		return c.json(result);
	}
);

export const getStandarHargaByIdHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['get'] }),
	zValidator('param', StandarHargaParamSchema, 'Mendapatkan Detail Standar Harga Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getStandarHargaById(id);
		return c.json(result);
	}
);

export const createStandarHargaHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['create'] }),
	zValidator('json', StandarHargaCreateSchema, 'Membuat Standar Harga Perencanaan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createStandarHarga(data, session);
		return c.json(result, 201);
	}
);

export const modifyStandarHargaHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['update'] }),
	zValidator('param', StandarHargaParamSchema, 'Memperbarui Standar Harga Perencanaan'),
	zValidator('json', StandarHargaUpdateSchema, 'Memperbarui Standar Harga Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyStandarHarga(id, data, session);
		return c.json(result);
	}
);

export const removeStandarHargaHandler = factory.createHandlers(
	authMiddleware({ prnc_standar_harga: ['delete'] }),
	zValidator('param', StandarHargaParamSchema, 'Menghapus Standar Harga Perencanaan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeStandarHarga(id);
		return c.json(result);
	}
);
