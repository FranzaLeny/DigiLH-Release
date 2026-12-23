import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';
import { AppError } from '@core/utils/error';

import {
	createNotaDinasPd,
	generateNotaDinasDariPd,
	getNotaDinasPdById,
	getNotaDinasPdCount,
	getNotaDinasPdList,
	getOpsiPenomoranNotaDinas,
	modifyNotaDinasPd,
	removeNotaDinasPd
} from './nota-dinas-pd.service';
import {
	GenerateNotaDinasDariPdSchema,
	NotaDinasPdCountSchema,
	NotaDinasPdCreateSchema,
	NotaDinasPdOpsiPenomoranQuerySchema,
	NotaDinasPdPaginationSchema,
	NotaDinasPdParamSchema,
	NotaDinasPdUpdateSchema,
	RegisterNotaDinasPdSchema
} from './nota-dinas-pd.validator';
import {
	assignNotaDinasPdRegisterNumber,
	revokeNotaDinasPdRegisterNumber
} from './nota-dinas-pd-register.service';

export const getNotaDinasPdListHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['list'] }),
	zValidator('query', NotaDinasPdPaginationSchema, 'Mendapatkan Daftar Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getNotaDinasPdList(query);
		return c.json(result);
	}
);

export const getNotaDinasPdCountHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['list'] }),
	zValidator('query', NotaDinasPdCountSchema, 'Mendapatkan Total Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getNotaDinasPdCount(query);
		return c.json(result);
	}
);

export const getOpsiPenomoranNotaDinasHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['create'] }),
	zValidator(
		'query',
		NotaDinasPdOpsiPenomoranQuerySchema,
		'Mendapatkan Opsi Penomoran Surat Keluar Nota Dinas'
	),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getOpsiPenomoranNotaDinas(query);
		return c.json(result);
	}
);

export const getNotaDinasPdByIdHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['get'] }),
	zValidator('param', NotaDinasPdParamSchema, 'Mendapatkan Detail Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getNotaDinasPdById(id);
		return c.json(result);
	}
);

export const createNotaDinasPdHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['create'] }),
	zValidator('json', NotaDinasPdCreateSchema, 'Membuat Draft Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const data = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await createNotaDinasPd(data, userId);
		return c.json(result, 201);
	}
);

export const modifyNotaDinasPdHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['update'] }, { permission: false }),
	zValidator('param', NotaDinasPdParamSchema, 'Memperbarui Nota Dinas Perjalanan Dinas'),
	zValidator('json', NotaDinasPdUpdateSchema, 'Memperbarui Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyNotaDinasPd(id, data, session);
		return c.json(result);
	}
);

export const removeNotaDinasPdHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['delete'] }, { permission: false }),
	zValidator('param', NotaDinasPdParamSchema, 'Menghapus Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const result = await removeNotaDinasPd(id, session);
		return c.json(result);
	}
);

export const generateNotaDinasDariPdHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['create'] }),
	zValidator(
		'json',
		GenerateNotaDinasDariPdSchema,
		'Menyusun Saran Draft Nota Dinas dari Referensi Perjalanan Dinas'
	),
	async (c) => {
		const data = c.req.valid('json');
		const result = await generateNotaDinasDariPd(data);
		return c.json(result);
	}
);

export const assignNotaDinasPdRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['register'] }),
	zValidator('param', NotaDinasPdParamSchema, 'Registrasi Nomor Nota Dinas Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const rawBody = await c.req.text();
		let tanggal: string | undefined;
		if (rawBody.trim()) {
			let rawJson: unknown;
			try {
				rawJson = JSON.parse(rawBody);
			} catch {
				throw new AppError({
					errorCode: 'INVALID_JSON_DATA',
					message: 'Format JSON tidak valid.',
					statusCode: 400
				});
			}
			const parsed = RegisterNotaDinasPdSchema.safeParse(rawJson);
			if (!parsed.success) {
				throw new AppError({
					errorCode: 'INVALID_JSON_DATA',
					message: 'Format tanggal registrasi Nota Dinas tidak valid.',
					statusCode: 400
				});
			}
			tanggal = parsed.data.tanggal;
		}
		const result = await assignNotaDinasPdRegisterNumber(id, userId, tanggal);
		return c.json(result);
	}
);

export const revokeNotaDinasPdRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ nota_dinas_pd: ['register'] }),
	zValidator(
		'param',
		NotaDinasPdParamSchema,
		'Membatalkan Registrasi Nomor Nota Dinas Perjalanan Dinas'
	),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const result = await revokeNotaDinasPdRegisterNumber(id, userId);
		return c.json(result);
	}
);
