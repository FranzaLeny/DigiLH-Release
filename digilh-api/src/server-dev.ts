import { serve } from 'bun';

import { Scalar } from '@scalar/hono-api-reference';
import { Hono } from 'hono';

import openApiDoc from '../public/openapi.json';
import routes from './server';

const envPort = Number(process.env.PORT || process.env.port);
const envHostname = '0.0.0.0';

const app = new Hono();

app.get('/doc', (c) => c.json(openApiDoc));
app.get('/api/doc', (c) => c.json(openApiDoc));

app.get(
	'/',
	Scalar({
		url: '/api/doc',
		pageTitle: 'DigiLH API',
		theme: 'bluePlanet',
		isEditable: true,
		customCss: `
    @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap');

    :root {
      --scalar-font: "Geist", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --scalar-font-code: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
		`
	})
);

app.route('/', routes);

const server = serve({
	fetch: app.fetch,
	port: Number.isSafeInteger(envPort) ? envPort : 3001,
	hostname: envHostname,
	idleTimeout: 255
});

console.info(`Server running on ${server?.url.toString()}`);
