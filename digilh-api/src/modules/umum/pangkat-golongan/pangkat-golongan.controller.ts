import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createPangkatGolongan,
	getPangkatGolonganByKode,
	getPangkatGolonganCount,
	getPangkatGolonganList,
	modifyPangkatGolongan,
	removePangkatGolongan
} from './pangkat-golongan.service';
import {
	PaginationSchema,
	PangkatGolonganCountSchema,
	PangkatGolonganCreateSchema,
	PangkatGolonganParamSchema,
	PangkatGolonganUpdateSchema
} from './pangkat-golongan.validator';

export const getPangkatGolonganListHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Pangkat Golongan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPangkatGolonganList(query);
		return c.json(result);
	}
);

export const getPangkatGolonganCountHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['list'] }),
	zValidator('query', PangkatGolonganCountSchema, 'Mendapatkan total Pangkat Golongan'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPangkatGolonganCount(query);
		return c.json(result);
	}
);

export const getPangkatGolonganByKodeHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['get'] }),
	zValidator('param', PangkatGolonganParamSchema, 'Mendapatkan detail Pangkat Golongan'),
	async (c) => {
		const { kode } = c.req.valid('param');
		const result = await getPangkatGolonganByKode(kode);
		return c.json(result);
	}
);

export const createPangkatGolonganHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['create'] }),
	zValidator('json', PangkatGolonganCreateSchema, 'Membuat Pangkat Golongan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createPangkatGolongan(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifyPangkatGolonganHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['update'] }),
	zValidator('param', PangkatGolonganParamSchema, 'Memperbarui Pangkat Golongan'),
	zValidator('json', PangkatGolonganUpdateSchema, 'Memperbarui Pangkat Golongan'),
	async (c) => {
		const { kode } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPangkatGolongan(kode, data, session.userId);
		return c.json(result);
	}
);

export const removePangkatGolonganHandler = factory.createHandlers(
	authMiddleware({ pangkat_golongan: ['delete'] }),
	zValidator('param', PangkatGolonganParamSchema, 'Menghapus Pangkat Golongan'),
	async (c) => {
		const { kode } = c.req.valid('param');
		const result = await removePangkatGolongan(kode);
		return c.json(result);
	}
);
