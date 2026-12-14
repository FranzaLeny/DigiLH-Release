import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	createProgram,
	getProgramById,
	getProgramBySlug,
	getProgramList,
	modifyProgram,
	removeProgram
} from './program.service';
import {
	programCreateSchema,
	programParamSchema,
	programQuerySchema,
	programSlugParamSchema,
	programUpdateSchema
} from './program.validator';

export const getProgramListHandler = factory.createHandlers(
	authMiddleware({ program: ['list'] }, false),
	zValidator('query', programQuerySchema, 'Query daftar program unggulan'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const result = await getProgramList(query, session);
		return c.json(result);
	}
);

export const getProgramDetailHandler = factory.createHandlers(
	authMiddleware({ program: ['get'] }, false),
	zValidator('param', programParamSchema, 'Parameter ID Program Unggulan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getProgramById(id);
		return c.json(result);
	}
);

export const getProgramBySlugHandler = factory.createHandlers(
	authMiddleware({ program: ['get'] }, false),
	zValidator('param', programSlugParamSchema, 'Parameter Slug Program Unggulan'),
	async (c) => {
		const { slug } = c.req.valid('param');
		const result = await getProgramBySlug(slug);
		return c.json(result);
	}
);

export const createProgramHandler = factory.createHandlers(
	authMiddleware({ program: ['create'] }),
	zValidator('json', programCreateSchema, 'Menambahkan program unggulan baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createProgram({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyProgramHandler = factory.createHandlers(
	authMiddleware({ program: ['update'] }),
	zValidator('param', programParamSchema, 'Parameter ID Program Unggulan'),
	zValidator('json', programUpdateSchema, 'Memperbarui program unggulan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyProgram({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removeProgramHandler = factory.createHandlers(
	authMiddleware({ program: ['delete'] }),
	zValidator('param', programParamSchema, 'Parameter ID Program Unggulan'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeProgram(id);
		return c.json(result);
	}
);
