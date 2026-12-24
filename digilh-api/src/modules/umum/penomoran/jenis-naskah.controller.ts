import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createJenisNaskah,
	getJenisNaskahById,
	getJenisNaskahList,
	modifyJenisNaskah,
	removeJenisNaskah
} from './jenis-naskah.service';
import {
	JenisNaskahCreateSchema,
	JenisNaskahFindSchema,
	JenisNaskahParamSchema,
	JenisNaskahUpdateSchema
} from './jenis-naskah.validator';

export const getJenisNaskahListHandler = factory.createHandlers(
	authMiddleware({ jenis_naskah: ['list'] }),
	zValidator('query', JenisNaskahFindSchema, 'Mendapatkan Daftar Jenis Naskah'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getJenisNaskahList(query);
		return c.json(result);
	}
);

export const getJenisNaskahByIdHandler = factory.createHandlers(
	authMiddleware({ jenis_naskah: ['get'] }),
	zValidator('param', JenisNaskahParamSchema, 'Mendapatkan Detail Jenis Naskah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getJenisNaskahById(id);
		return c.json(result);
	}
);

export const createJenisNaskahHandler = factory.createHandlers(
	authMiddleware({ jenis_naskah: ['create'] }),
	zValidator('json', JenisNaskahCreateSchema, 'Membuat Jenis Naskah'),
	async (c) => {
		const data = c.req.valid('json');
		const result = await createJenisNaskah(data);
		return c.json(result, 201);
	}
);

export const updateJenisNaskahHandler = factory.createHandlers(
	authMiddleware({ jenis_naskah: ['update'] }),
	zValidator('param', JenisNaskahParamSchema, 'ID Jenis Naskah'),
	zValidator('json', JenisNaskahUpdateSchema, 'Memperbarui Jenis Naskah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const result = await modifyJenisNaskah(id, data);
		return c.json(result);
	}
);

export const deleteJenisNaskahHandler = factory.createHandlers(
	authMiddleware({ jenis_naskah: ['delete'] }),
	zValidator('param', JenisNaskahParamSchema, 'Menghapus Jenis Naskah'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeJenisNaskah(id);
		return c.json(result);
	}
);
