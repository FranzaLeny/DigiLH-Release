import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSuratMasuk,
	getSuratMasukAgenda,
	getSuratMasukById,
	getSuratMasukCount,
	getSuratMasukList,
	lockSuratMasuk,
	modifySuratMasuk,
	removeSuratMasuk,
	unlockSuratMasuk
} from './surat-masuk.service';
import {
	PaginationSchema,
	SuratMasukAgendaQuerySchema,
	SuratMasukCountSchema,
	SuratMasukCreateSchema,
	SuratMasukParamSchema,
	SuratMasukUpdateSchema
} from './surat-masuk.validator';

export const getSuratMasukListHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Surat Masuk'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratMasukList(query);
		return c.json(result);
	}
);

export const getSuratMasukCountHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['list'] }),
	zValidator('query', SuratMasukCountSchema, 'Mendapatkan total Surat Masuk'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratMasukCount(query);
		return c.json(result);
	}
);

export const getSuratMasukAgendaHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['list'] }),
	zValidator('query', SuratMasukAgendaQuerySchema, 'Mengambil Agenda Surat Masuk'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratMasukAgenda(query);
		return c.json(result);
	}
);

export const getSuratMasukByIdHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['get'] }),
	zValidator('param', SuratMasukParamSchema, 'Mendapatkan detail Surat Masuk'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSuratMasukById(id);
		return c.json(result);
	}
);

export const createSuratMasukHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['create'] }),
	zValidator('json', SuratMasukCreateSchema, 'Membuat Surat Masuk'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSuratMasuk(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifySuratMasukHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['update'] }),
	zValidator('param', SuratMasukParamSchema, 'Memperbarui Surat Masuk'),
	zValidator('json', SuratMasukUpdateSchema, 'Memperbarui Surat Masuk'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');

		const result = await modifySuratMasuk(id, data, userId);
		return c.json(result);
	}
);

export const removeSuratMasukHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['delete'] }),
	zValidator('param', SuratMasukParamSchema, 'Menghapus Surat Masuk'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSuratMasuk(id);
		return c.json(result);
	}
);

export const lockSuratMasukHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['lock'] }),
	zValidator('param', SuratMasukParamSchema, 'Mengunci Surat Masuk'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');

		const result = await lockSuratMasuk(id, userId);
		return c.json(result);
	}
);

export const unlockSuratMasukHandler = factory.createHandlers(
	authMiddleware({ surat_masuk: ['lock'] }),
	zValidator('param', SuratMasukParamSchema, 'Membatalkan Kunci Surat Masuk'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');

		const result = await unlockSuratMasuk(id, userId);
		return c.json(result);
	}
);
