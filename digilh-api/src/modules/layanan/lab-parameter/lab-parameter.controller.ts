import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	addBakuMutu,
	addMetode,
	createParameter,
	getParameterById,
	getParameterList,
	modifyBakuMutu,
	modifyMetode,
	modifyParameter,
	removeBakuMutu,
	removeMetode,
	removeParameter
} from './lab-parameter.service';
import {
	labBakuMutuCreateSchema,
	labBakuMutuParamSchema,
	labBakuMutuUpdateSchema,
	labMetodeCreateSchema,
	labMetodeParamSchema,
	labMetodeUpdateSchema,
	labParameterCreateSchema,
	labParameterParamSchema,
	labParameterQuerySchema,
	labParameterUpdateSchema
} from './lab-parameter.validator';

export const getParameterListHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['list'] }),
	zValidator('query', labParameterQuerySchema, 'Query daftar parameter laboratorium'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getParameterList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getParameterByIdHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['get'] }),
	zValidator('param', labParameterParamSchema, 'Parameter ID parameter laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getParameterById(id);
		return c.json(result);
	}
);

export const createParameterHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['create'] }),
	zValidator('json', labParameterCreateSchema, 'Menambahkan parameter laboratorium baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createParameter({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyParameterHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['update'] }),
	zValidator('param', labParameterParamSchema, 'Parameter ID parameter laboratorium'),
	zValidator('json', labParameterUpdateSchema, 'Memperbarui parameter laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyParameter({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removeParameterHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['delete'] }),
	zValidator('param', labParameterParamSchema, 'Parameter ID parameter laboratorium'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeParameter(id);
		return c.json(result);
	}
);

export const addMetodeHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['create'] }),
	zValidator('param', labParameterParamSchema, 'Parameter ID parameter laboratorium'),
	zValidator('json', labMetodeCreateSchema, 'Menambahkan metode analisis parameter baru'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await addMetode({ parameterId: id, data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyMetodeHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['update'] }),
	zValidator('param', labMetodeParamSchema, 'Parameter ID parameter dan metode laboratorium'),
	zValidator('json', labMetodeUpdateSchema, 'Memperbarui metode analisis parameter'),
	async (c) => {
		const { id, metodeId } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyMetode({
			parameterId: id,
			metodeId,
			data: body,
			userId: session?.userId
		});
		return c.json(result);
	}
);

export const removeMetodeHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['delete'] }),
	zValidator('param', labMetodeParamSchema, 'Parameter ID parameter dan metode laboratorium'),
	async (c) => {
		const { id, metodeId } = c.req.valid('param');
		const result = await removeMetode({ parameterId: id, metodeId });
		return c.json(result);
	}
);

export const addBakuMutuHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['create'] }),
	zValidator('param', labParameterParamSchema, 'Parameter ID parameter laboratorium'),
	zValidator('json', labBakuMutuCreateSchema, 'Menambahkan baku mutu parameter baru'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await addBakuMutu({ parameterId: id, data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyBakuMutuHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['update'] }),
	zValidator('param', labBakuMutuParamSchema, 'Parameter ID parameter dan baku mutu laboratorium'),
	zValidator('json', labBakuMutuUpdateSchema, 'Memperbarui baku mutu parameter'),
	async (c) => {
		const { id, bakuMutuId } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyBakuMutu({
			parameterId: id,
			bakuMutuId,
			data: body,
			userId: session?.userId
		});
		return c.json(result);
	}
);

export const removeBakuMutuHandler = factory.createHandlers(
	authMiddleware({ lab_parameter: ['delete'] }),
	zValidator('param', labBakuMutuParamSchema, 'Parameter ID parameter dan baku mutu laboratorium'),
	async (c) => {
		const { id, bakuMutuId } = c.req.valid('param');
		const result = await removeBakuMutu({ parameterId: id, bakuMutuId });
		return c.json(result);
	}
);
