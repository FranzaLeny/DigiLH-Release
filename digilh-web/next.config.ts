import type { NextConfig } from 'next';

import {
	AUTH_ROUTE_PREFIXES,
	IMG_REMOTE_PATTERNS,
	IS_INDEXABLE,
	NO_INDEX_HEADER_VALUE,
	PROTECTED_ROUTE_PREFIXES
} from '@/shared/config/app-config';
import pkg from './package.json';

const defaultDevOrigins = ['localhost', '127.0.0.1', '0.0.0.0'];
const devOriginsEnv =
	process.env.NEXT_DEV_ORIGINS?.split(',')?.map((origin) => origin.trim()) || [];
const devOrigins = [...defaultDevOrigins, ...devOriginsEnv]?.filter(Boolean);

const nextConfig: NextConfig = {
	cacheComponents: true,
	partialPrefetching: true,
	env: {
		NEXT_API_SSR_BASE_URL: process.env.API_SSR_BASE_URL,
		NEXT_PUBLIC_API_BASE_URL: process.env.API_BASE_URL,
		NEXT_PUBLIC_API_PORT: process.env.API_PORT || process.env.PUBLIC_API_PORT,

		NEXT_PUBLIC_BASE_URL: process.env.BASE_URL || process.env.WEB_BASE_URL,
		NEXT_PRODUCTION_BASE_URL: process.env.PRODUCTION_BASE_URL || process.env.PRODUCTION_WEB_BASE_URL,

		NEXT_STORAGE_BUCKET: process.env.STORAGE_BUCKET,
		NEXT_STORAGE_API_ENDPOINT: process.env.STORAGE_API_ENDPOINT,
		NEXT_PUBLIC_STORAGE_BASE_URL: process.env.STORAGE_BASE_URL,
		NEXT_STORAGE_ACCESS_KEY_ID: process.env.STORAGE_ACCESS_KEY_ID,
		NEXT_STORAGE_SECRET_ACCESS_KEY: process.env.STORAGE_SECRET_ACCESS_KEY,

		NEXT_AUTH_COOKIE_NAME: process.env.BETTER_AUTH_COOKIE_NAME,
		NEXT_PUBLIC_APP_VERSION: pkg.version
	},
	serverExternalPackages: [],
	allowedDevOrigins: devOrigins,
	images: {
		maximumRedirects: 0,
		maximumDiskCacheSize: 200 * 1024 * 1024,
		qualities: [75, 80, 100],
		imageSizes: [100, 250, 300, 400, 500, 600, 900, 1000, 1200],
		remotePatterns: IMG_REMOTE_PATTERNS
	},
	compiler: {
		removeConsole: process.env.NODE_ENV !== 'development' ? { exclude: ['info'] } : false
	},
	headers: async () => {
		const noIndexHeaders = [{ key: 'X-Robots-Tag', value: NO_INDEX_HEADER_VALUE }];
		const staticAssetsCacheRule = {
			source: '/:path(icon-.*|favicon.ico|apple-touch-icon.*|manifest.json|site.webmanifest)',
			headers: [
				{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }
			]
		};
		if (!IS_INDEXABLE) {
			return [staticAssetsCacheRule, { source: '/:path*', headers: noIndexHeaders }];
		}

		const protectedPattern = PROTECTED_ROUTE_PREFIXES.map((p) => p.slice(1)).join('|');
		const authPattern = AUTH_ROUTE_PREFIXES.map((p) => p.slice(1)).join('|');

		return [
			staticAssetsCacheRule,
			{ source: `/:prefix(${protectedPattern})`, headers: noIndexHeaders },
			{ source: `/:prefix(${protectedPattern})/:path*`, headers: noIndexHeaders },
			{ source: `/:prefix(${authPattern})`, headers: noIndexHeaders },
			{ source: '/lapor/:laporId', headers: noIndexHeaders }
		];
	},
	experimental: {
		typedEnv: true,
		serverActions: { bodySizeLimit: '4mb' },
		useTypeScriptCli: true,
		optimizePackageImports: [
			'@daypicker/react',
			'@turf/boolean-point-in-polygon',
			'@turf/helpers',
			'@aws-sdk/client-s3',
			'@aws-sdk/s3-request-presigner',
			'react-phone-number-input',
			'lucide-react',
			'date-fns',
			'lodash-es',
			'motion',
			'motion/react',
			'zod',
			'date-fns/locale',
			'html5-qrcode',
			'react-leaflet',
			'leaflet'
		]
	}
};

export default nextConfig;
