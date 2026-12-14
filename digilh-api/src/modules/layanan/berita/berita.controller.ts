import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createBerita,
	createKategoriBerita,
	generateBeritaWithAi,
	getBeritaById,
	getBeritaBySlug,
	getBeritaCount,
	getBeritaList,
	getHeadlineBerita,
	getKategoriBeritaById,
	getKategoriBeritaList,
	getPopularBerita,
	modifyBerita,
	modifyKategoriBerita,
	removeBerita,
	removeKategoriBerita
} from './berita.service';
import {
	BeritaCountSchema,
	BeritaCreateSchema,
	BeritaGenerateAiSchema,
	BeritaParamSchema,
	BeritaSearchSchema,
	BeritaSlugParamSchema,
	BeritaUpdateSchema,
	KategoriBeritaCreateSchema,
	KategoriBeritaParamSchema,
	KategoriBeritaSearchSchema,
	KategoriBeritaUpdateSchema
} from './berita.validator';

export const getBeritaListHandler = factory.createHandlers(
	authMiddleware({ berita: ['list'] }, false),
	zValidator('query', BeritaSearchSchema, 'Mendapatkan daftar berita'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');

		const queryStatus = !session?.hasPermission
			? STATUS.PUBLISHED
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getBeritaList({ ...query, status: queryStatus });
		return c.json(result);
	}
);

export const getBeritaCountHandler = factory.createHandlers(
	authMiddleware({ berita: ['list'] }, false),
	zValidator('query', BeritaCountSchema, 'Mendapatkan total berita'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');

		const queryStatus = !session?.hasPermission
			? STATUS.PUBLISHED
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getBeritaCount({ ...query, status: queryStatus });
		return c.json(result);
	}
);

export const getHeadlineBeritaHandler = factory.createHandlers(async (c) => {
	const result = await getHeadlineBerita();
	return c.json(result);
});

export const getPopularBeritaHandler = factory.createHandlers(async (c) => {
	const result = await getPopularBerita();
	return c.json(result);
});

export const getBeritaBySlugHandler = factory.createHandlers(
	authMiddleware({ berita: ['get'] }, false),
	zValidator('param', BeritaSlugParamSchema, 'Mendapatkan detail berita berdasarkan slug'),
	async (c) => {
		const { slug } = c.req.valid('param');
		const session = c.get('session');
		const result = await getBeritaBySlug(slug, session);
		return c.json(result);
	}
);

export const getBeritaByIdHandler = factory.createHandlers(
	authMiddleware({ berita: ['get'] }, false),
	zValidator('param', BeritaParamSchema, 'Mendapatkan detail berita berdasarkan ID'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const result = await getBeritaById(id, session);
		return c.json(result);
	}
);

export const generateBeritaAiHandler = factory.createHandlers(
	authMiddleware({ berita: ['create'] }),
	zValidator('json', BeritaGenerateAiSchema, 'Membuat draf berita dengan AI'),
	async (c) => {
		const data = c.req.valid('json');
		const result = await generateBeritaWithAi(data);
		return c.json(result);
	}
);

export const createBeritaHandler = factory.createHandlers(
	authMiddleware({ berita: ['create'] }),
	zValidator('json', BeritaCreateSchema, 'Membuat berita baru'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createBerita(data, session);
		return c.json(result, 201);
	}
);

export const modifyBeritaHandler = factory.createHandlers(
	authMiddleware({ berita: ['update'] }),
	zValidator('param', BeritaParamSchema, 'Memperbarui berita'),
	zValidator('json', BeritaUpdateSchema, 'Memperbarui berita'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyBerita(id, data, session);
		return c.json(result);
	}
);

export const removeBeritaHandler = factory.createHandlers(
	authMiddleware({ berita: ['delete'] }),
	zValidator('param', BeritaParamSchema, 'Menghapus berita'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeBerita(id);
		return c.json(result);
	}
);

export const getKategoriBeritaListHandler = factory.createHandlers(
	authMiddleware({ kategori_berita: ['list'] }, false),
	zValidator('query', KategoriBeritaSearchSchema, 'Mendapatkan daftar kategori berita'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');

		const queryStatus = !session?.hasPermission
			? STATUS.ACTIVE
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getKategoriBeritaList({ ...query, status: queryStatus });
		return c.json(result);
	}
);

export const getKategoriBeritaByIdHandler = factory.createHandlers(
	authMiddleware({ kategori_berita: ['get'] }, false),
	zValidator('param', KategoriBeritaParamSchema, 'Mendapatkan detail kategori berita'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getKategoriBeritaById(id);
		return c.json(result);
	}
);

export const createKategoriBeritaHandler = factory.createHandlers(
	authMiddleware({ kategori_berita: ['create'] }),
	zValidator('json', KategoriBeritaCreateSchema, 'Membuat kategori berita baru'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createKategoriBerita(data, session);
		return c.json(result, 201);
	}
);

export const modifyKategoriBeritaHandler = factory.createHandlers(
	authMiddleware({ kategori_berita: ['update'] }),
	zValidator('param', KategoriBeritaParamSchema, 'Memperbarui kategori berita'),
	zValidator('json', KategoriBeritaUpdateSchema, 'Memperbarui kategori berita'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyKategoriBerita(id, data, session);
		return c.json(result);
	}
);

export const removeKategoriBeritaHandler = factory.createHandlers(
	authMiddleware({ kategori_berita: ['delete'] }),
	zValidator('param', KategoriBeritaParamSchema, 'Menghapus kategori berita'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeKategoriBerita(id);
		return c.json(result);
	}
);
