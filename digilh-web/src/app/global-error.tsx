'use client';

import './globals.css';

import { useEffect } from 'react';

import { ErrorFallback, extractErrorDigest } from '@/shared/components/ui/error-fallback';

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<html lang='id-ID'>
			<body>
				<title>Terjadi Kesalahan</title>
				<main className='layout-content flex min-h-svh items-center justify-center py-12'>
					<ErrorFallback digest={extractErrorDigest(error)} onRetry={retry} useNativeLink />
				</main>
			</body>
		</html>
	);
}
