import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSkpd,
	getSkpdById,
	getSkpdCount,
	getSkpdDefault,
	getSkpdList,
	getSkpdPrerequisites,
	modifySkpd,
	removeSkpd
} from './skpd.service';
import {
	PaginationSchema,
	SkpdCountSchema,
	SkpdCreateSchema,
	SkpdFindOneQuerySchema,
	SkpdParamSchema,
	SkpdPrerequisitesQuerySchema,
	SkpdUpdateSchema
} from './skpd.validator';

export const getSkpdListHandler = factory.createHandlers(
	authMiddleware({ skpd: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSkpdList(query);
		return c.json(result);
	}
);

export const getSkpdCountHandler = factory.createHandlers(
	authMiddleware({ skpd: ['list'] }),
	zValidator('query', SkpdCountSchema, 'Mendapatkan total SKPD'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getSkpdCount(query);
		return c.json(result);
	}
);

export const getSkpdDefaultHandler = factory.createHandlers(
	authMiddleware(undefined, false),
	async (c) => {
		const result = await getSkpdDefault();
		return c.json(result || null);
	}
);

export const getSkpdPrerequisitesHandler = factory.createHandlers(
	authMiddleware({ skpd: ['get'] }),
	zValidator('param', SkpdParamSchema, 'Mendapatkan prasyarat SKPD'),
	zValidator('query', SkpdPrerequisitesQuerySchema, 'Mendapatkan prasyarat SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { tahun } = c.req.valid('query');
		const result = await getSkpdPrerequisites(id, tahun);
		return c.json(result);
	}
);

export const getSkpdByIdHandler = factory.createHandlers(
	authMiddleware({ skpd: ['get'] }),
	zValidator('param', SkpdParamSchema, 'Mendapatkan detail SKPD'),
	zValidator('query', SkpdFindOneQuerySchema, 'Mendapatkan detail SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { include } = c.req.valid('query');
		const result = await getSkpdById(
			id,
			include ? (Array.isArray(include) ? include : [include]) : undefined
		);
		return c.json(result);
	}
);

export const createSkpdHandler = factory.createHandlers(
	authMiddleware({ skpd: ['create'] }),
	zValidator('json', SkpdCreateSchema, 'Membuat SKPD'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createSkpd(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifySkpdHandler = factory.createHandlers(
	authMiddleware({ skpd: ['update'] }),
	zValidator('param', SkpdParamSchema, 'Memperbarui SKPD'),
	zValidator('json', SkpdUpdateSchema, 'Memperbarui SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');

		const { userId } = c.get('session');

		const result = await modifySkpd(id, data, userId);
		return c.json(result);
	}
);

export const removeSkpdHandler = factory.createHandlers(
	authMiddleware({ skpd: ['delete'] }),
	zValidator('param', SkpdParamSchema, 'Menghapus SKPD'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeSkpd(id);
		return c.json(result);
	}
);
