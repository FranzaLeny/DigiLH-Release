import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	PresensiLogQuerySchema,
	PresensiLogsCreateSchema,
	PresensiLogVerificationSchema,
	PresensiParamSchema
} from './presensi.validator';
import {
	createPresensiLogs,
	getPresensiLogById,
	getPresensiLogList,
	removePresensiLog,
	revokePresensiLogVerification,
	verifyPresensiLog
} from './presensi-log.service';

export const createPresensiLogsHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('json', PresensiLogsCreateSchema, 'Membuat Presensi'),
	async (c) => {
		const data = c.req.valid('json');
		const rawJson = await c.req.json<{ logs: unknown }>();
		const session = c.get('session');
		const result = await createPresensiLogs(data, rawJson.logs, session);

		return c.json(result);
	}
);

export const verifyPresensiLogHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['update'] }),
	zValidator('param', PresensiParamSchema, 'Verifikasi log presensi'),
	zValidator('json', PresensiLogVerificationSchema, 'Verifikasi log presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const data = c.req.valid('json');
		const session = c.get('session');
		const result = await verifyPresensiLog(param.id, data, session);
		return c.json(result);
	}
);

export const revokePresensiLogVerificationHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['delete'] }),
	zValidator('param', PresensiParamSchema, 'Membatalkan verifikasi presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const result = await revokePresensiLogVerification(param.id);
		return c.json(result);
	}
);

export const getPresensiLogListHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['listOwned'] }),
	zValidator('query', PresensiLogQuerySchema, 'Mengambil data log presensi'),
	async (c) => {
		const query = c.req.valid('query');
		const session = c.get('session');
		const result = await getPresensiLogList(query, session);
		return c.json(result);
	}
);

export const getPresensiLogHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['getOwned'] }),
	zValidator('param', PresensiParamSchema, 'Mengambil data log presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const session = c.get('session');
		const result = await getPresensiLogById(param.id, session);
		return c.json(result);
	}
);

export const deletePresensiLogHandler = factory.createHandlers(
	authMiddleware({ presensi_log: ['delete'] }),
	zValidator('param', PresensiParamSchema, 'Menghapus data log presensi'),
	async (c) => {
		const param = c.req.valid('param');
		const result = await removePresensiLog(param.id);
		return c.json(result);
	}
);
