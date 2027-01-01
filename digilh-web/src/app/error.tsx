'use client';

import { useEffect } from 'react';

import { ErrorFallback, extractErrorDigest } from '@/shared/components/ui/error-fallback';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<section className='layout-content flex min-h-[70svh] items-center justify-center py-12'>
			<ErrorFallback digest={extractErrorDigest(error)} onRetry={retry} />
		</section>
	);
}
