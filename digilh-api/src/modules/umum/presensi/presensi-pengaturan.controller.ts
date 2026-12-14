import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	PresensiParamSchema,
	PresensiPegawaiUpsertSchema,
	PresensiPengaturanCreateSchema,
	PresensiPengaturanQuerySchema,
	PresensiPengaturanSkpdQuerySchema,
	PresensiPengaturanUpdateSchema
} from './presensi.validator';
import { modifyPresensiPegawai } from './presensi-pegawai.service';
import {
	createPresensiPengaturan,
	getPresensiPengaturan,
	getPresensiPengaturanBySkpd,
	getPresensiPengaturanList,
	getPresensiPengaturanPegawai,
	modifyPresensiPengaturan,
	removePresensiPengaturan
} from './presensi-pengaturan.service';

export const createPresensiPengaturanHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['create'] }),
	zValidator('json', PresensiPengaturanCreateSchema, 'Membuat pengaturan presensi'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createPresensiPengaturan(data, session);
		return c.json(result);
	}
);

export const getPresensiPengaturanListHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['list'] }),
	zValidator('query', PresensiPengaturanQuerySchema, 'Mengambil daftar pengaturan presensi'),
	async (c) => {
		const query = c.req.valid('query');
		const limit = query.limit || 10;
		const page = query.page || 1;
		const offset = (page - 1) * limit;
		const result = await getPresensiPengaturanList({ limit, offset, skpdId: query.skpdId });
		return c.json(result);
	}
);

export const getPresensiPengaturanBySkpdHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['list'] }),
	zValidator('query', PresensiPengaturanSkpdQuerySchema, 'Mengambil pengaturan presensi per SKPD'),
	async (c) => {
		const { skpdId } = c.req.valid('query');
		const result = await getPresensiPengaturanBySkpd(skpdId);
		return c.json(result);
	}
);

export const getPresensiPengaturanHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['list'] }),
	zValidator('param', PresensiParamSchema, 'Mengambil pengaturan presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const result = await getPresensiPengaturan(param.id);
		return c.json(result);
	}
);

export const getPresensiPengaturanPegawaiHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['list'] }),
	zValidator('param', PresensiParamSchema, 'Mengambil pengaturan presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const result = await getPresensiPengaturanPegawai(param.id);
		return c.json(result);
	}
);

export const modifyPresensiPengaturanHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['update'] }),
	zValidator('param', PresensiParamSchema, 'Mengubah pengaturan presensi'),
	zValidator('json', PresensiPengaturanUpdateSchema, 'Mengubah pengaturan presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPresensiPengaturan(param.id, data, session);
		return c.json(result);
	}
);

export const upsertPresensiPengaturanPegawaiHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['update'] }),
	zValidator('param', PresensiParamSchema, 'Upsert anggota presensi'),
	zValidator('json', PresensiPegawaiUpsertSchema, 'Upsert anggota presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const data = c.req.valid('json');
		const result = await modifyPresensiPegawai(param.id, data);
		return c.json(result);
	}
);

export const deletePresensiPengaturanHandler = factory.createHandlers(
	authMiddleware({ presensi_pengaturan: ['delete'] }),
	zValidator('param', PresensiParamSchema, 'Menghapus pengaturan presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const result = await removePresensiPengaturan(param.id);
		return c.json(result);
	}
);
