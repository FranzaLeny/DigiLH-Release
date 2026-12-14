import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createSubOrganisasi,
	deleteSubOrganisasi,
	getOrganisasi,
	getSubOrganisasiById,
	getSubOrganisasiList,
	updateOrganisasi,
	updateSubOrganisasi
} from './organisasi.service';
import {
	OrganisasiUpdateSchema,
	SubOrganisasiCreateSchema,
	SubOrganisasiParamSchema,
	SubOrganisasiUpdateSchema
} from './organisasi.validator';

export const getOrganisasiHandler = factory.createHandlers(
	authMiddleware({ organisasi: ['get'] }, false),
	async (c) => {
		const result = await getOrganisasi();
		return c.json(result);
	}
);

export const updateOrganisasiHandler = factory.createHandlers(
	authMiddleware({ organisasi: ['update'] }),
	zValidator('json', OrganisasiUpdateSchema, 'Memperbarui profil organisasi'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await updateOrganisasi({ data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const getSubOrganisasiListHandler = factory.createHandlers(
	authMiddleware({ sub_organisasi: ['list'] }, false),
	async (c) => {
		const result = await getSubOrganisasiList();
		return c.json(result);
	}
);

export const getSubOrganisasiDetailHandler = factory.createHandlers(
	authMiddleware({ sub_organisasi: ['get'] }, false),
	zValidator('param', SubOrganisasiParamSchema, 'Mendapatkan detail sub-organisasi'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getSubOrganisasiById(id);
		return c.json(result);
	}
);

export const createSubOrganisasiHandler = factory.createHandlers(
	authMiddleware({ sub_organisasi: ['create'] }),
	zValidator('json', SubOrganisasiCreateSchema, 'Menambahkan sub-organisasi baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createSubOrganisasi({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const updateSubOrganisasiHandler = factory.createHandlers(
	authMiddleware({ sub_organisasi: ['update'] }),
	zValidator('param', SubOrganisasiParamSchema, 'Parameter ID sub-organisasi'),
	zValidator('json', SubOrganisasiUpdateSchema, 'Memperbarui data sub-organisasi'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await updateSubOrganisasi({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const deleteSubOrganisasiHandler = factory.createHandlers(
	authMiddleware({ sub_organisasi: ['delete'] }),
	zValidator('param', SubOrganisasiParamSchema, 'Parameter ID sub-organisasi'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await deleteSubOrganisasi(id);
		return c.json(result);
	}
);
