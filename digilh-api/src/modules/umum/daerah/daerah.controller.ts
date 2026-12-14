import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createDaerah,
	getDaerahById,
	getDaerahCount,
	getDaerahList,
	modifyDaerah,
	removeDaerah
} from './daerah.service';
import {
	DaerahCountSchema,
	DaerahCreateSchema,
	DaerahParamSchema,
	DaerahUpdateSchema,
	PaginationSchema
} from './daerah.validator';

export const getDaerahListHandler = factory.createHandlers(
	authMiddleware({ daerah: ['list'] }),
	zValidator('query', PaginationSchema, 'Mendapatkan Daftar Daerah'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getDaerahList({ ...query, level: query.level ?? 2 });
		return c.json(result);
	}
);

export const getDaerahCountHandler = factory.createHandlers(
	authMiddleware({ daerah: ['list'] }),
	zValidator('query', DaerahCountSchema, 'Mendapatkan total Daerah'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getDaerahCount(query);
		return c.json(result);
	}
);

export const getDaerahByIdHandler = factory.createHandlers(
	authMiddleware({ daerah: ['get'] }),
	zValidator('param', DaerahParamSchema, 'Mendapatkan detail Daerah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getDaerahById(id);
		return c.json(result);
	}
);

export const createDaerahHandler = factory.createHandlers(
	authMiddleware({ daerah: ['create'] }),
	zValidator('json', DaerahCreateSchema, 'Membuat Daerah'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createDaerah(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifyDaerahHandler = factory.createHandlers(
	authMiddleware({ daerah: ['update'] }),
	zValidator('param', DaerahParamSchema, 'Memperbarui Daerah'),
	zValidator('json', DaerahUpdateSchema, 'Memperbarui Daerah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyDaerah(id, data, session.userId);
		return c.json(result);
	}
);

export const removeDaerahHandler = factory.createHandlers(
	authMiddleware({ daerah: ['delete'] }),
	zValidator('param', DaerahParamSchema, 'Menghapus Daerah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeDaerah(id);
		return c.json(result);
	}
);
