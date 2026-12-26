import { Hono } from 'hono';
import { logger } from 'hono/logger';

import server from '../dist/server.js';
import openApiDoc from '../public/openapi.json';

const app = new Hono();

const escapeHtml = (value) =>
	String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');

const getOrigin = (url) => {
	try {
		return new URL(url).origin;
	} catch {
		return '';
	}
};

const getDocsBaseUrl = (reqUrl) => {
	const envBaseUrl = process.env.DOCS_BASE_URL?.trim();
	if (envBaseUrl) {
		try {
			return new URL(envBaseUrl).toString().replace(/\/+$/, '');
		} catch {
			// Fallback ke origin request apabila DOCS_BASE_URL tidak valid
		}
	}
	return getOrigin(reqUrl);
};

app.use(logger());

app.get('/:filename{favicon.(ico|png|svg)}', (c) => {
	return c.html(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <text 
                x="50" 
                y="50" 
                font-size="100" 
                fill="#34D59A" 
                font-family="sans-serif"
                font-weight="bold"
                text-anchor="middle" 
                dominant-baseline="central"
            >
                Fx
            </text>
        </svg>`,
		200,
		{ 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=604800' }
	);
});

app.get('/robots.txt', (c) => {
	const baseUrl = getDocsBaseUrl(c.req.url);
	const sitemapLine = baseUrl ? `\nSitemap: ${baseUrl}/sitemap.xml` : '';
	return c.text(`User-agent: *\nAllow: /\nAllow: /openapi.json${sitemapLine}\n`, 200, {
		'Cache-Control': 'public, max-age=86400'
	});
});

app.get('/sitemap.xml', (c) => {
	const baseUrl = getDocsBaseUrl(c.req.url) || '';
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeHtml(`${baseUrl}/`)}</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${escapeHtml(`${baseUrl}/openapi.json`)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>`;
	return c.body(xml, 200, {
		'Content-Type': 'application/xml; charset=utf-8',
		'Cache-Control': 'public, max-age=86400'
	});
});

app.get('/', (c) => {
	const apiTitle = openApiDoc.info?.title || 'DigiLH API';
	const apiVersion = openApiDoc.info?.version || '1.0.0';
	const title = `${apiTitle} — Dokumentasi OpenAPI`;
	const description = `Dokumentasi resmi REST API ${apiTitle} v${apiVersion} berbasis OpenAPI 3.1 untuk layanan digital Dinas Lingkungan Hidup.`;
	const baseUrl = getDocsBaseUrl(c.req.url);
	const canonicalUrl = baseUrl ? `${baseUrl}/` : '/';
	const openApiUrl = baseUrl ? `${baseUrl}/openapi.json` : '/openapi.json';
	const faviconUrl = baseUrl ? `${baseUrl}/favicon.svg` : '/favicon.svg';

	const structuredData = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'WebAPI',
		name: apiTitle,
		description,
		version: apiVersion,
		url: canonicalUrl,
		documentation: openApiUrl,
		inLanguage: 'id'
	});

	const scalarConfig = JSON.stringify({ withDefaultFonts: false });

	return c.html(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow" />
    <meta name="theme-color" content="#34D59A" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="icon" type="image/svg+xml" href="${escapeHtml(faviconUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:site_name" content="${escapeHtml(apiTitle)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <style>
      :root {
        --scalar-font: "Geist", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        --scalar-font-code: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }
      body {
        margin: 0;
        font-family: var(--scalar-font);
      }
    </style>
    <script type="application/ld+json">${structuredData}</script>
  </head>
  <body>
    <noscript>
      <main>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(description)}</p>
        <p><a href="${escapeHtml(openApiUrl)}">Unduh Spesifikasi OpenAPI (JSON)</a></p>
      </main>
    </noscript>
    <script
      id="api-reference"
      data-url="${escapeHtml(openApiUrl)}"
      data-configuration="${escapeHtml(scalarConfig)}"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`);
});

app.route('/', server);

export default app;
