import type { Metadata } from 'next';

import cfg from '../../../config.json';

const { meta, siteSection, imageRemotePatterns, ...config } = cfg;

export const APP_LOCALE = { direction: 'ltr', lang: config.locale || 'id' };

export const APP_LOGO_URL = config.logoUrl || '/images/logo/app-logo.webp';
export const APP_DOWNLOAD_URL = config.appDownloadUrl;
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || '';

export const APP_CONFIG = { ...config, description: meta.nameDescription };
export const SECTION = siteSection;

export const SITE_NAME = `${APP_CONFIG.name}`;

const TITLE = meta.title || `${SITE_NAME} - Tata Kelola Lingkungan Hidup Kab. Lembata`;

/** Domain kanonikal production. Hanya domain ini yang boleh di-index mesin pencari. */
const PRODUCTION_URL = process.env.NEXT_PRODUCTION_BASE_URL;

export const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000').replace(
	/\/+$/,
	''
);

/** true hanya jika aplikasi berjalan di domain production (preview, staging, localhost => false). */
export const IS_INDEXABLE =
	process.env.NODE_ENV === 'production' && (!PRODUCTION_URL || BASE_URL === PRODUCTION_URL);

/**
 * Prefix route yang membutuhkan autentikasi.
 * WAJIB sinkron dengan `config.matcher` di `src/proxy.ts` (matcher harus literal statis).
 */
export const PROTECTED_ROUTE_PREFIXES = [
	'/auth',
	'/dashboard',
	'/keuangan',
	'/layanan',
	'/perencanaan',
	'/profile',
	'/sistem',
	'/umum'
] as const;

/** Route autentikasi (halaman login / reset password). */
export const AUTH_ROUTE_PREFIXES = ['/sign-in', '/forget-password'] as const;

/** Route publik yang berisi data privat (detail pengaduan). Prefix dengan trailing slash agar `/lapor` tetap ter-index. */
export const PRIVATE_PUBLIC_ROUTE_PREFIXES = ['/lapor/'] as const;

/** Route publik yang dimasukkan ke sitemap. */
export const PUBLIC_SITEMAP_ROUTES = ['/', '/berita', '/documents', '/program', '/lapor'] as const;

/** Nilai header `X-Robots-Tag` untuk halaman yang tidak boleh di-index (berlaku untuk semua mesin pencari). */
export const NO_INDEX_HEADER_VALUE = 'noindex, nofollow, noarchive, nosnippet, noimageindex';

/** Metadata robots generik (tanpa `googleBot`) agar berlaku untuk semua mesin pencari. */
export const NO_INDEX_ROBOTS: Metadata['robots'] = {
	index: false,
	follow: false,
	noarchive: true,
	nosnippet: true,
	noimageindex: true,
	nocache: true
};

export const INDEX_ROBOTS: Metadata['robots'] = {
	index: true,
	follow: true,
	'max-video-preview': -1,
	'max-image-preview': 'large',
	'max-snippet': -1
};

const TWITTER_HANDLE = config.twitterHandle || '@dlh_lembata';

const _keyWords = [
	APP_CONFIG.brandName,
	APP_CONFIG.name,
	APP_CONFIG.organization,
	`${APP_CONFIG.name} ${APP_CONFIG.brandName}`,
	'perjalanan dinas',
	'tugas dinas',
	'fungsi dinas',
	'surat menyurat',
	'pengaduan masyarakat',
	'layanan publik',
	'lingkungan hidup lembata',
	'persampahan lembata'
].map((v) => v.toLocaleLowerCase());

export const BASE_METADATA: Metadata = {
	title: { default: TITLE, template: `%s | ${SITE_NAME}` },
	description: meta.description,
	keywords: _keyWords,
	authors: [{ name: config.creator }, { name: config.organization, url: BASE_URL }],
	metadataBase: new URL(BASE_URL),
	alternates: { canonical: '/' },
	icons: {
		icon: [
			{ url: '/favicon.ico', sizes: '32x32' },
			{ url: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
			{ url: '/favicon.svg', type: 'image/svg+xml' }
		],
		apple: [{ url: '/apple-icon.png', sizes: '180x180' }]
	},
	openGraph: {
		title: TITLE,
		description: meta.ogDescription,
		url: BASE_URL,
		siteName: SITE_NAME,
		images: [
			{
				url: meta.ogImageUrl,
				width: 1200,
				height: 630,
				alt: `${SITE_NAME} - ${APP_CONFIG.organization}`,
				type: 'image/png'
			}
		],
		locale: 'id_ID',
		type: 'website'
	},
	twitter: {
		card: 'summary_large_image',
		site: TWITTER_HANDLE,
		creator: TWITTER_HANDLE,
		title: TITLE,
		description: meta.ogDescription,
		images: [
			{
				url: meta.ogImageUrl,
				width: 1200,
				height: 630,
				alt: `${SITE_NAME} - ${APP_CONFIG.organization}`
			}
		]
	},
	applicationName: SITE_NAME,
	publisher: APP_CONFIG.organization,
	formatDetection: { email: false, address: false, telephone: false },
	referrer: 'origin-when-cross-origin',
	creator: APP_CONFIG.creator
};

export const ROOT_METADATA: Metadata = {
	...BASE_METADATA,
	robots: IS_INDEXABLE ? INDEX_ROBOTS : NO_INDEX_ROBOTS
};

type ImageRemotePattern = {
	protocol?: 'https' | 'http' | undefined;
	hostname: string;
	port?: string | undefined;
	pathname?: string | undefined;
	search?: string | undefined;
};

const getStorageRemotePattern = (): ImageRemotePattern | null => {
	const rawUrl = process.env.STORAGE_BASE_URL || process.env.NEXT_PUBLIC_STORAGE_BASE_URL;
	if (!rawUrl) return null;

	try {
		const url = new URL(rawUrl);
		const protocol = url.protocol.replace(':', '');
		if (protocol !== 'http' && protocol !== 'https') return null;

		const basePath = url.pathname.replace(/\/+$/, '');
		return {
			protocol,
			hostname: url.hostname,
			...(url.port ? { port: url.port } : {}),
			pathname: basePath ? `${basePath}/**` : '/**'
		};
	} catch {
		return null;
	}
};

const storageRemotePattern = getStorageRemotePattern();

export const IMG_REMOTE_PATTERNS: ImageRemotePattern[] = storageRemotePattern
	? [storageRemotePattern]
	: (imageRemotePatterns as ImageRemotePattern[]);
