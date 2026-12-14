import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';

import { getPegawaiByUser } from './auth.service';

export const getPegawaiByUserHandler = factory.createHandlers(authMiddleware(), async (c) => {
	const session = c.get('session');
	const data = await getPegawaiByUser(session);
	return c.json(data);
});
