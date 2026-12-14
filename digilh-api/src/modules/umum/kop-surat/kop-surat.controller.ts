import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createKopSurat,
	getDefaultKopSurat,
	getKopSuratById,
	getKopSuratCount,
	getKopSuratList,
	modifyKopSurat,
	removeKopSurat
} from './kop-surat.service';
import {
	GetDefaultKopSuratQuerySchema,
	KopSuratCountSchema,
	KopSuratCreateSchema,
	KopSuratPaginationSchema,
	KopSuratParamSchema,
	KopSuratUpdateSchema
} from './kop-surat.validator';

export const getKopSuratListHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['list'] }),
	zValidator('query', KopSuratPaginationSchema, 'Mendapatkan Daftar Kop Surat'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getKopSuratList(query);
		return c.json(result);
	}
);

export const getKopSuratCountHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['list'] }),
	zValidator('query', KopSuratCountSchema, 'Mendapatkan total Kop Surat'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getKopSuratCount(query);
		return c.json(result);
	}
);

export const getKopSuratByIdHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['get'] }),
	zValidator('param', KopSuratParamSchema, 'Mendapatkan detail Kop Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getKopSuratById(id);
		return c.json(result);
	}
);

export const getDefaultKopSuratHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['get'] }),
	zValidator('query', GetDefaultKopSuratQuerySchema, 'Mendapatkan Kop Surat Default'),
	async (c) => {
		const { skpdId } = c.req.valid('query');
		const result = await getDefaultKopSurat(skpdId);
		return c.json(result);
	}
);

export const createKopSuratHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['create'] }),
	zValidator('json', KopSuratCreateSchema, 'Membuat Kop Surat'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createKopSurat(data, session);
		return c.json(result, 201);
	}
);

export const modifyKopSuratHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['update'] }),
	zValidator('param', KopSuratParamSchema, 'Memperbarui Kop Surat'),
	zValidator('json', KopSuratUpdateSchema, 'Memperbarui Kop Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyKopSurat(id, data, session);
		return c.json(result);
	}
);

export const removeKopSuratHandler = factory.createHandlers(
	authMiddleware({ kop_surat: ['delete'] }),
	zValidator('param', KopSuratParamSchema, 'Menghapus Kop Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const result = await removeKopSurat(id, session);
		return c.json(result);
	}
);
