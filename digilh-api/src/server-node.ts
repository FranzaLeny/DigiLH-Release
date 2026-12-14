import 'dotenv/config';

import { serve } from '@hono/node-server';

import routes from './server';

const envPort = Number(process.env.PORT);

const server = serve({
	fetch: routes.fetch,
	port: Number.isSafeInteger(envPort) ? envPort : 3001,
	serverOptions: { requestTimeout: 60_000 }
});

console.info(server?.address());
