import type { MetadataRoute } from 'next';

import { APP_CONFIG } from '@/shared/config/app-config';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: APP_CONFIG.name,
		short_name: APP_CONFIG.brandName,
		description: APP_CONFIG.description,
		start_url: '/',
		display: 'standalone',
		background_color: '#ffffff',
		theme_color: '#16a34a',
		icons: [
			{ src: '/icon-48x48.png', sizes: '48x48', type: 'image/png' },
			{ src: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
			{ src: '/icon-512x512.png', sizes: '512x512', type: 'image/png' }
		]
	};
}
