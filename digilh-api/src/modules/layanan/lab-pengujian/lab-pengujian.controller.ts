import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	assignPengujianRegisterNumber,
	createPengujian,
	getPengujianById,
	getPengujianList,
	modifyPengujian,
	removePengujian,
	revokePengujianRegisterNumber
} from './lab-pengujian.service';
import {
	labPengujianCreateSchema,
	labPengujianParamSchema,
	labPengujianQuerySchema,
	labPengujianUpdateSchema
} from './lab-pengujian.validator';

export const getPengujianListHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['list'] }, false),
	zValidator('query', labPengujianQuerySchema, 'Query daftar laporan pengujian laboratorium'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.PUBLISHED : query.status;

		const result = await getPengujianList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getPengujianDetailHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['get'] }, false),
	zValidator('param', labPengujianParamSchema, 'Parameter ID laporan pengujian laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const session = c.get('session');
		const statusFilter = !session?.hasPermission ? { eq: STATUS.PUBLISHED } : undefined;
		const result = await getPengujianById(id, { status: statusFilter });
		return c.json(result);
	}
);

export const createPengujianHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['create'] }),
	zValidator('json', labPengujianCreateSchema, 'Menambahkan laporan pengujian laboratorium baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createPengujian({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyPengujianHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['update'] }),
	zValidator('param', labPengujianParamSchema, 'Parameter ID laporan pengujian laboratorium'),
	zValidator('json', labPengujianUpdateSchema, 'Memperbarui laporan pengujian laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyPengujian({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const assignPengujianRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['update'] }),
	zValidator('param', labPengujianParamSchema, 'Registrasi Nomor Laporan Pengujian'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const result = await assignPengujianRegisterNumber(id, userId);
		return c.json(result);
	}
);

export const revokePengujianRegisterNumberHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['update'] }),
	zValidator('param', labPengujianParamSchema, 'Membatalkan Registrasi Nomor Laporan Pengujian'),
	async (c) => {
		const { id } = c.req.valid('param');
		const { userId } = c.get('session');
		const result = await revokePengujianRegisterNumber(id, userId);
		return c.json(result);
	}
);

export const removePengujianHandler = factory.createHandlers(
	authMiddleware({ lab_pengujian: ['delete'] }),
	zValidator('param', labPengujianParamSchema, 'Parameter ID laporan pengujian laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removePengujian(id);
		return c.json(result);
	}
);
