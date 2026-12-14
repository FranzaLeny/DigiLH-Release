import { serve } from 'bun';

import app from './server';

const envPort = Number(process.env.PORT || process.env.port);
const envHostname = '0.0.0.0';

const server = serve({
	fetch: app.fetch,
	port: Number.isSafeInteger(envPort) ? envPort : 3001,
	hostname: envHostname,
	idleTimeout: 255
});

console.info(`Server running on ${server?.url.toString()}`);
