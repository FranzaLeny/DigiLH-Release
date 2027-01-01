import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSuratPengantar,
	getSuratPengantarById,
	getSuratPengantarCount,
	getSuratPengantarList,
	modifySuratPengantar,
	removeSuratPengantar
} from './surat-pengantar.service';
import {
	PaginationSchema,
	SuratPengantarAgendaQuerySchema,
	SuratPengantarCountSchema,
	SuratPengantarCreateSchema,
	SuratPengantarParamSchema,
	SuratPengantarTerimaSchema,
	SuratPengantarUpdateSchema
} from './surat-pengantar.validator';
import {
	assignSuratPengantarRegisterNumber,
	getSuratPengantarAgenda,
	recordSuratPengantarTerima,
	revokeSuratPengantarRegisterNumber
} from './surat-pengantar-register.service';

export const getSuratPengantarListHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Surat Pengantar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratPengantarList(query);
		return c.json(result);
	}
);

export const getSuratPengantarCountHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['list'] }),
	zValidator('query', SuratPengantarCountSchema, 'Mendapatkan Total Surat Pengantar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratPengantarCount(query);
		return c.json(result);
	}
);

export const getSuratPengantarAgendaHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['list'] }),
	zValidator('query', SuratPengantarAgendaQuerySchema, 'Mengambil Buku Agenda Surat Pengantar'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSuratPengantarAgenda(query);
		return c.json(result);
	}
);

export const getSuratPengantarByIdHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['get'] }),
	zValidator('param', SuratPengantarParamSchema, 'Mendapatkan Detail Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSuratPengantarById(id);
		return c.json(result);
	}
);

export const createSuratPengantarHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['create'] }),
	zValidator('json', SuratPengantarCreateSchema, 'Membuat Surat Pengantar'),
	async (c) => {
		const data = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await createSuratPengantar(data, userId);
		return c.json(result, 201);
	}
);

export const modifySuratPengantarHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['update'] }),
	zValidator('param', SuratPengantarParamSchema, 'Memperbarui Surat Pengantar'),
	zValidator('json', SuratPengantarUpdateSchema, 'Memperbarui Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await modifySuratPengantar(id, data, userId);
		return c.json(result);
	}
);

export const removeSuratPengantarHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['delete'] }),
	zValidator('param', SuratPengantarParamSchema, 'Menghapus Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSuratPengantar(id);
		return c.json(result);
	}
);

export const assignSuratPengantarRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['register'] }),
	zValidator('param', SuratPengantarParamSchema, 'Registrasi Nomor Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const result = await assignSuratPengantarRegisterNumber(id, userId);
		return c.json(result);
	}
);

export const revokeSuratPengantarRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['register'] }),
	zValidator('param', SuratPengantarParamSchema, 'Membatalkan Registrasi Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const result = await revokeSuratPengantarRegisterNumber(id, userId);
		return c.json(result);
	}
);

export const recordSuratPengantarTerimaHandler = factory.createHandlers(
	authMiddleware({ surat_pengantar: ['update'] }),
	zValidator('param', SuratPengantarParamSchema, 'Mencatat Tanda Terima Surat Pengantar'),
	zValidator('json', SuratPengantarTerimaSchema, 'Mencatat Tanda Terima Surat Pengantar'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await recordSuratPengantarTerima(id, data, userId);
		return c.json(result);
	}
);
