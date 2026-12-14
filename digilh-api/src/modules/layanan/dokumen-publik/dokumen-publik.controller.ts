import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createDokumenPublik,
	createKategoriDokumen,
	getDokumenPublikById,
	getDokumenPublikList,
	getKategoriDokumenById,
	getKategoriDokumenList,
	modifyDokumenPublik,
	modifyKategoriDokumen,
	removeDokumenPublik,
	removeKategoriDokumen
} from './dokumen-publik.service';
import {
	createDokumenPublikSchema,
	createKategoriDokumenSchema,
	dokumenPublikParamSchema,
	dokumenPublikQuerySchema,
	kategoriDokumenParamSchema,
	kategoriDokumenQuerySchema,
	updateDokumenPublikSchema,
	updateKategoriDokumenSchema
} from './dokumen-publik.validator';

// --- Kategori Dokumen Handlers ---

export const getKategoriDokumenListHandler = factory.createHandlers(
	authMiddleware({ kategori_dokumen: ['list'] }, false),
	zValidator('query', kategoriDokumenQuerySchema, 'Query kategori dokumen'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getKategoriDokumenList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getKategoriDokumenDetailHandler = factory.createHandlers(
	authMiddleware({ kategori_dokumen: ['get'] }, false),
	zValidator('param', kategoriDokumenParamSchema, 'Parameter ID Kategori Dokumen'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getKategoriDokumenById(id);
		return c.json(result);
	}
);

export const createKategoriDokumenHandler = factory.createHandlers(
	authMiddleware({ kategori_dokumen: ['create'] }),
	zValidator('json', createKategoriDokumenSchema, 'Menambahkan kategori dokumen baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createKategoriDokumen({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const updateKategoriDokumenHandler = factory.createHandlers(
	authMiddleware({ kategori_dokumen: ['update'] }),
	zValidator('param', kategoriDokumenParamSchema, 'Parameter ID Kategori Dokumen'),
	zValidator('json', updateKategoriDokumenSchema, 'Memperbarui kategori dokumen'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyKategoriDokumen({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const deleteKategoriDokumenHandler = factory.createHandlers(
	authMiddleware({ kategori_dokumen: ['delete'] }),
	zValidator('param', kategoriDokumenParamSchema, 'Parameter ID Kategori Dokumen'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeKategoriDokumen(id);
		return c.json(result);
	}
);

// --- Dokumen Publik Handlers ---

export const getDokumenPublikListHandler = factory.createHandlers(
	authMiddleware({ dokumen_publik: ['list'] }, false),
	zValidator('query', dokumenPublikQuerySchema, 'Query daftar dokumen publik'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');
		const statusFilter = !session?.hasPermission
			? STATUS.PUBLISHED
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getDokumenPublikList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getDokumenPublikDetailHandler = factory.createHandlers(
	authMiddleware({ dokumen_publik: ['get'] }, false),
	zValidator('param', dokumenPublikParamSchema, 'Parameter ID Dokumen Publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const result = await getDokumenPublikById(id, session);
		return c.json(result);
	}
);

export const createDokumenPublikHandler = factory.createHandlers(
	authMiddleware({ dokumen_publik: ['create'] }),
	zValidator('json', createDokumenPublikSchema, 'Menambahkan dokumen publik baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createDokumenPublik({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const updateDokumenPublikHandler = factory.createHandlers(
	authMiddleware({ dokumen_publik: ['update'] }),
	zValidator('param', dokumenPublikParamSchema, 'Parameter ID Dokumen Publik'),
	zValidator('json', updateDokumenPublikSchema, 'Memperbarui dokumen publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyDokumenPublik({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const deleteDokumenPublikHandler = factory.createHandlers(
	authMiddleware({ dokumen_publik: ['delete'] }),
	zValidator('param', dokumenPublikParamSchema, 'Parameter ID Dokumen Publik'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeDokumenPublik(id);
		return c.json(result);
	}
);
