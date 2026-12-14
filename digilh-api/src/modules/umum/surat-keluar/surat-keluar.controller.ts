import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	assignSuratKeluarRegisterNumber,
	createSuratKeluar,
	getSuratKeluarAgenda,
	getSuratKeluarById,
	getSuratKeluarCount,
	getSuratKeluarList,
	modifySuratKeluar,
	removeSuratKeluar,
	revokeSuratKeluarRegisterNumber
} from './surat-keluar.service';
import {
	PaginationSchema,
	SuratKeluarAgendaQuerySchema,
	SuratKeluarCountSchema,
	SuratKeluarCreateSchema,
	SuratKeluarParamSchema,
	SuratKeluarUpdateSchema
} from './surat-keluar.validator';

export const getSuratKeluarListHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Surat Keluar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratKeluarList(query);
		return c.json(result);
	}
);

export const getSuratKeluarCountHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['list'] }),
	zValidator('query', SuratKeluarCountSchema, 'Mendapatkan total Surat Keluar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratKeluarCount(query);
		return c.json(result);
	}
);

export const getSuratKeluarAgendaHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['list'] }),
	zValidator('query', SuratKeluarAgendaQuerySchema, 'Mengambil Penomoran Surat Keluar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratKeluarAgenda(query);
		return c.json(result);
	}
);

export const getSuratKeluarByIdHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['get'] }),
	zValidator('param', SuratKeluarParamSchema, 'Mendapatkan detail Surat Keluar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSuratKeluarById(id);
		return c.json(result);
	}
);

export const createSuratKeluarHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['create'] }),
	zValidator('json', SuratKeluarCreateSchema, 'Membuat Surat Keluar'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSuratKeluar(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifySuratKeluarHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['update'] }),
	zValidator('param', SuratKeluarParamSchema, 'Memperbarui Surat Keluar'),
	zValidator('json', SuratKeluarUpdateSchema, 'Memperbarui Surat Keluar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');

		const result = await modifySuratKeluar(id, data, userId);
		return c.json(result);
	}
);

export const removeSuratKeluarHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['delete'] }),
	zValidator('param', SuratKeluarParamSchema, 'Menghapus Surat Keluar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSuratKeluar(id);
		return c.json(result);
	}
);

export const assignSuratKeluarRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['register'] }),
	zValidator('param', SuratKeluarParamSchema, 'Registrasi Nomor Surat Keluar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');

		const result = await assignSuratKeluarRegisterNumber(id, userId);
		return c.json(result);
	}
);

export const revokeSuratKeluarRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ surat_keluar: ['register'] }),
	zValidator('param', SuratKeluarParamSchema, 'Membatalkan Registrasi Surat Keluar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');

		const result = await revokeSuratKeluarRegisterNumber(id, userId);
		return c.json(result);
	}
);
