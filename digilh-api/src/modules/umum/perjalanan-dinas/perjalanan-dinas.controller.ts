import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createPerjalananDinas,
	generatePerjalananDinasDariNotaDinas,
	getManyPelaksana,
	getPerjalananDinasById,
	getPerjalananDinasCount,
	getPerjalananDinasList,
	getPerjalananDinasRekap,
	getPerjalananDinasReportByPelaksana,
	modifyPerjalananDinas,
	removePerjalananDinas
} from './perjalanan-dinas.service';
import {
	PerjalananDinasCountSchema,
	PerjalananDinasCreateSchema,
	PerjalananDinasFromNotaDinasSchema,
	PerjalananDinasLaporanBodySchema,
	PerjalananDinasOverlapSchema,
	PerjalananDinasPaginationSchema,
	PerjalananDinasParamSchema,
	PerjalananDinasProposeSchema,
	PerjalananDinasRegisterBookQuerySchema,
	PerjalananDinasRegisterSchema,
	PerjalananDinasRekapQuerySchema,
	PerjalananDinasReportPelaksanaSchema,
	PerjalananDinasUpdateSchema
} from './perjalanan-dinas.validator';
import { getPerjalananDinasRegister } from './perjalanan-dinas-agenda.service';
import { getOrGenerateLaporan } from './perjalanan-dinas-laporan.service';
import { proposePerjalananDinas } from './perjalanan-dinas-propose.service';
import { registerPerjalananDinas } from './perjalanan-dinas-register.service';

export const getPerjalananDinasListHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator('query', PerjalananDinasPaginationSchema, 'Mendapatkan Daftar Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPerjalananDinasList(query);
		return c.json(result);
	}
);

export const getPerjalananDinasCountHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator('query', PerjalananDinasCountSchema, 'Mendapatkan total Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPerjalananDinasCount(query);
		return c.json(result);
	}
);

export const getPerjalananDinasByIdHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['get'] }),
	zValidator('param', PerjalananDinasParamSchema, 'Mendapatkan detail Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getPerjalananDinasById(id);
		return c.json(result);
	}
);

export const getLaporanPerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['get'] }),
	zValidator('param', PerjalananDinasParamSchema, 'Mendapatkan Laporan Perjalanan Dinas'),
	zValidator('json', PerjalananDinasLaporanBodySchema, 'Parameter Laporan Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await getOrGenerateLaporan(id, body, userId);
		return c.json(result);
	}
);

export const createPerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['create'] }),
	zValidator('json', PerjalananDinasCreateSchema, 'Membuat Perjalanan Dinas'),
	async (c) => {
		const data = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await createPerjalananDinas(data, userId);
		return c.json(result, 201);
	}
);

export const modifyPerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['update'] }, { permission: false }),
	zValidator('param', PerjalananDinasParamSchema, 'Memperbarui Perjalanan Dinas'),
	zValidator('json', PerjalananDinasUpdateSchema, 'Memperbarui Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPerjalananDinas(id, data, session);
		return c.json(result);
	}
);

export const removePerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['delete'] }, { permission: false }),
	zValidator('param', PerjalananDinasParamSchema, 'Menghapus Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const result = await removePerjalananDinas(id, session);
		return c.json(result);
	}
);

export const getPerjalananDinasReportHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator('query', PerjalananDinasReportPelaksanaSchema, 'Mengambil Laporan Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPerjalananDinasReportByPelaksana(query);
		return c.json(result);
	}
);

export const registerPerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['register'] }),
	zValidator('param', PerjalananDinasParamSchema, 'Registrasi Perjalanan Dinas'),
	zValidator('json', PerjalananDinasRegisterSchema, 'Registrasi Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const { userId } = c.get('session');
		const result = await registerPerjalananDinas(id, body, userId);
		return c.json(result);
	}
);

export const proposePerjalananDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['create'] }),
	zValidator('param', PerjalananDinasParamSchema, 'Pengajuan Perjalanan Dinas'),
	zValidator('json', PerjalananDinasProposeSchema, 'Pengajuan Perjalanan Dinas'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await proposePerjalananDinas(id, body, session);
		return c.json(result);
	}
);

export const getManyPelaksanaHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator('query', PerjalananDinasOverlapSchema, 'Mengecek Jadwal Pelaksana'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getManyPelaksana(query);
		return c.json(result);
	}
);

export const getPerjalananDinasRegisterBookHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator(
		'query',
		PerjalananDinasRegisterBookQuerySchema,
		'Mengambil Buku Register Perjalanan Dinas'
	),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPerjalananDinasRegister(query);
		return c.json(result);
	}
);

export const generatePerjalananDinasFromNotaDinasHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['create'] }),
	zValidator(
		'json',
		PerjalananDinasFromNotaDinasSchema,
		'Mengisi Draf Perjalanan Dinas dari Nota Dinas'
	),
	async (c) => {
		const body = c.req.valid('json');
		const result = await generatePerjalananDinasDariNotaDinas(body);
		return c.json(result);
	}
);

export const getPerjalananDinasRekapHandler = factory.createHandlers(
	authMiddleware({ perjalanan_dinas: ['list'] }),
	zValidator('query', PerjalananDinasRekapQuerySchema, 'Mengambil Rekapitulasi Perjalanan Dinas'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await getPerjalananDinasRekap(query);
		return c.json(result);
	}
);
