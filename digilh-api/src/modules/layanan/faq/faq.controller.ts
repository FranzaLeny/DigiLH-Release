import { STATUS } from '@core/constants/status';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import { createFaq, getFaqById, getFaqList, modifyFaq, removeFaq } from './faq.service';
import { faqCreateSchema, faqParamSchema, faqQuerySchema, faqUpdateSchema } from './faq.validator';

export const getFaqListHandler = factory.createHandlers(
	authMiddleware({ faq: ['list'] }, false),
	zValidator('query', faqQuerySchema, 'Query daftar tanya jawab FAQ'),
	async (c) => {
		const session = c.get('session');
		const query = c.req.valid('query');
		const statusFilter = !session?.hasPermission ? STATUS.ACTIVE : query.status;

		const result = await getFaqList({ ...query, status: statusFilter });
		return c.json(result);
	}
);

export const getFaqDetailHandler = factory.createHandlers(
	authMiddleware({ faq: ['get'] }, false),
	zValidator('param', faqParamSchema, 'Parameter ID FAQ'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await getFaqById(id);
		return c.json(result);
	}
);

export const createFaqHandler = factory.createHandlers(
	authMiddleware({ faq: ['create'] }),
	zValidator('json', faqCreateSchema, 'Menambahkan FAQ baru'),
	async (c) => {
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await createFaq({ data: body, userId: session?.userId });
		return c.json(result, 201);
	}
);

export const modifyFaqHandler = factory.createHandlers(
	authMiddleware({ faq: ['update'] }),
	zValidator('param', faqParamSchema, 'Parameter ID FAQ'),
	zValidator('json', faqUpdateSchema, 'Memperbarui FAQ'),
	async (c) => {
		const { id } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');
		const result = await modifyFaq({ id, data: body, userId: session?.userId });
		return c.json(result);
	}
);

export const removeFaqHandler = factory.createHandlers(
	authMiddleware({ faq: ['delete'] }),
	zValidator('param', faqParamSchema, 'Parameter ID FAQ'),
	async (c) => {
		const { id } = c.req.valid('param');
		const result = await removeFaq(id);
		return c.json(result);
	}
);
