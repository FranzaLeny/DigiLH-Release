import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSuratKlasifikasi,
	getSuratKlasifikasiById,
	getSuratKlasifikasiCount,
	getSuratKlasifikasiList,
	modifySuratKlasifikasi,
	removeSuratKlasifikasi
} from './klasifikasi-surat.service';
import {
	PaginationSchema,
	SuratKlasifikasiCountSchema,
	SuratKlasifikasiCreateSchema,
	SuratKlasifikasiParamSchema,
	SuratKlasifikasiUpdateSchema
} from './klasifikasi-surat.validator';

export const getSuratKlasifikasiListHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Klasifikasi Surat'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratKlasifikasiList(query);
		return c.json(result);
	}
);

export const getSuratKlasifikasiCountHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['list'] }),
	zValidator('query', SuratKlasifikasiCountSchema, 'Mendapatkan total Klasifikasi Surat'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratKlasifikasiCount(query);
		return c.json(result);
	}
);

export const getSuratKlasifikasiByIdHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['get'] }),
	zValidator('param', SuratKlasifikasiParamSchema, 'Mendapatkan detail Klasifikasi Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSuratKlasifikasiById(id);
		return c.json(result);
	}
);

export const createSuratKlasifikasiHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['create'] }),
	zValidator('json', SuratKlasifikasiCreateSchema, 'Membuat Klasifikasi Surat'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSuratKlasifikasi(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifySuratKlasifikasiHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['update'] }),
	zValidator('param', SuratKlasifikasiParamSchema, 'Memperbarui Klasifikasi Surat'),
	zValidator('json', SuratKlasifikasiUpdateSchema, 'Memperbarui Klasifikasi Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifySuratKlasifikasi(id, data, session);
		return c.json(result);
	}
);

export const removeSuratKlasifikasiHandler = factory.createHandlers(
	authMiddleware({ surat_klasifikasi: ['delete'] }),
	zValidator('param', SuratKlasifikasiParamSchema, 'Menghapus Klasifikasi Surat'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSuratKlasifikasi(id);
		return c.json(result);
	}
);
