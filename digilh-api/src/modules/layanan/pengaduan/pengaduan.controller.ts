import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createPengaduan,
	getPengaduanById,
	getPengaduanCount,
	getPengaduanList,
	modifyPengaduan,
	removePengaduan
} from './pengaduan.service';
import {
	PengaduanCountSchema,
	PengaduanCreateSchema,
	PengaduanEmailSchema,
	PengaduanParamSchema,
	PengaduanSearchSchema,
	PengaduanUpdateSchema
} from './pengaduan.validator';

const censor = (str: string | null | undefined, length = 10) => {
	if (!str) return str;
	if (str.length < 2) return `*${str}${'*'.repeat(length)}`;
	return `*${str[1]}${'*'.repeat(length)}`;
};

export const getPengaduanListHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['update'] }, false),
	zValidator('query', PengaduanSearchSchema, 'Mendapatkan Daftar Pengaduan'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');

		const queryStatus = !session.userId
			? STATUS.PUBLISHED
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getPengaduanList({ ...query, status: queryStatus });

		if (session.hasPermission) {
			return c.json(result);
		}

		const { items, ...rest } = result;

		return c.json({
			...rest,
			items: items.map((item) => {
				const { teleponPelapor, namaPelapor, ...restItem } = item;
				return {
					teleponPelapor: censor(teleponPelapor, 12),
					namaPelapor: censor(namaPelapor, 20),
					...restItem
				};
			})
		});
	}
);

export const getPengaduanCountHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['update'] }, false),
	zValidator('query', PengaduanCountSchema, 'Mendapatkan total Pengaduan'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');

		const queryStatus = !session.userId
			? STATUS.PUBLISHED
			: query.status !== undefined
				? query.status
				: undefined;

		const result = await getPengaduanCount({ ...query, status: queryStatus });
		return c.json(result);
	}
);

export const getPengaduanByIdHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['update'] }, false),
	zValidator('param', PengaduanParamSchema, 'Mendapatkan detail Pengaduan'),
	zValidator('query', PengaduanEmailSchema, 'Mendapatkan detail Pengaduan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getPengaduanById(id);
		const session = c.get('session');

		const { email } = c.req.valid('query');

		if (email === result.emailPelapor || session.hasPermission) {
			return c.json(result);
		}

		const {
			emailPelapor,
			teleponPelapor,
			noWaPelapor,
			namaPelapor,
			alamatPelapor,
			desaPelapor,
			kecamatanPelapor,
			kabupatenPelapor,
			provinsiPelapor,
			...restItem
		} = result;

		return c.json({
			emailPelapor: censor(emailPelapor, 12),
			teleponPelapor: censor(teleponPelapor, 12),
			noWaPelapor: censor(noWaPelapor, 12),
			namaPelapor: censor(namaPelapor, 20),
			alamatPelapor: censor(alamatPelapor, 20),
			desaPelapor: censor(desaPelapor, 12),
			kecamatanPelapor: censor(kecamatanPelapor, 16),
			kabupatenPelapor: censor(kabupatenPelapor, 16),
			provinsiPelapor: censor(provinsiPelapor, 16),
			...restItem
		});
	}
);

export const createPengaduanHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['create'] }, false),
	zValidator('json', PengaduanCreateSchema, 'Membuat Pengaduan'),
	async (c) => {
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await createPengaduan(data, session);
		return c.json(result, 201);
	}
);

export const modifyPengaduanHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['update'] }),
	zValidator('param', PengaduanParamSchema, 'Memperbarui Pengaduan'),
	zValidator('json', PengaduanUpdateSchema, 'Memperbarui Pengaduan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPengaduan(id, data, session);
		return c.json(result);
	}
);

export const removePengaduanHandler = factory.createHandlers(
	authMiddleware({ pengaduan: ['delete'] }),
	zValidator('param', PengaduanParamSchema, 'Menghapus Pengaduan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removePengaduan(id);
		return c.json(result);
	}
);
