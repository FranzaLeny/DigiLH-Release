import { Hono } from 'hono';
import { logger } from 'hono/logger';

import { appCors } from './core/lib/hono/cors';
import { globalRateLimiter } from './core/lib/hono/rate-limit';
import routes from './routes';

const app = new Hono();

app.use('*', appCors);
app.use(globalRateLimiter);
if (process.env.NODE_ENV !== 'test') {
	app.use(logger());
}
app.route('/', routes);

export default app;
