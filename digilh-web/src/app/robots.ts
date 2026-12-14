import type { MetadataRoute } from 'next';

import {
	AUTH_ROUTE_PREFIXES,
	BASE_URL,
	IS_INDEXABLE,
	PRIVATE_PUBLIC_ROUTE_PREFIXES,
	PROTECTED_ROUTE_PREFIXES
} from '@/shared/config/app-config';

export default function robots(): MetadataRoute.Robots {
	if (!IS_INDEXABLE) {
		return { rules: { userAgent: '*', disallow: '/' } };
	}

	return {
		rules: {
			userAgent: '*',
			allow: '/',
			disallow: [
				...PROTECTED_ROUTE_PREFIXES,
				...AUTH_ROUTE_PREFIXES,
				...PRIVATE_PUBLIC_ROUTE_PREFIXES,
				'/*?callbackUrl='
			]
		},
		sitemap: `${BASE_URL}/sitemap.xml`
	};
}
