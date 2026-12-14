import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	copyPenomoranToNextYear,
	createPenomoran,
	getPenomoranById,
	getPenomoranCount,
	getPenomoranList,
	modifyPenomoran,
	removePenomoran
} from './penomoran.service';
import {
	PaginationSchema,
	PenomoranCopySchema,
	PenomoranCountSchema,
	PenomoranCreateSchema,
	PenomoranParamSchema,
	PenomoranUpdateSchema
} from './penomoran.validator';

export const getPenomoranListHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['list'] }),
	zValidator('query', PaginationSchema, 'Mengambil Daftar Penomoran'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPenomoranList(query);
		return c.json(result);
	}
);

export const getPenomoranByIdHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['get'] }),
	zValidator('param', PenomoranParamSchema, 'Mendapatkan detail Penomoran'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getPenomoranById(id);
		return c.json(result);
	}
);

export const getPenomoranCountHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['list'] }),
	zValidator('query', PenomoranCountSchema, 'Mendapatkan total Penomoran'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPenomoranCount(query);
		return c.json(result);
	}
);

export const createPenomoranHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['create'] }),
	zValidator('json', PenomoranCreateSchema, 'Membuat Penomoran'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createPenomoran(data, session.userId);
		return c.json(result, 201);
	}
);

export const copyPenomoranToNextYearHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['create'] }),
	zValidator('json', PenomoranCopySchema, 'Menyalin Penomoran ke Tahun Berikutnya'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await copyPenomoranToNextYear(data, session.userId);
		return c.json(result, 201);
	}
);

export const modifyPenomoranHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['update'] }),
	zValidator('param', PenomoranParamSchema, 'Memperbarui Penomoran'),
	zValidator('json', PenomoranUpdateSchema, 'Memperbarui Penomoran'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const { userId } = c.get('session');

		const result = await modifyPenomoran(id, data, userId);
		return c.json(result);
	}
);

export const removePenomoranHandler = factory.createHandlers(
	authMiddleware({ penomoran: ['delete'] }),
	zValidator('param', PenomoranParamSchema, 'Menghapus Penomoran'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removePenomoran(id);
		return c.json(result);
	}
);
