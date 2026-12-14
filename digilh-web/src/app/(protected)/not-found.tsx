'use client';
import { useRouter } from 'next/navigation';

import { ButtonBack } from '@/shared/components/ui/button-back';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';

export default function NotFound() {
	const router = useRouter();

	return (
		<section className='layout-content flex h-full grow flex-col items-center justify-center gap-4 overflow-auto'>
			<h2>404 - Resource not found</h2>
			<p>Could not find requested resource</p>
			<div className='flex gap-2'>
				<Button nativeButton={false} render={<Link href={'/dashboard'} prefetch={false} />}>
					Dashboard
				</Button>
				<Button onClick={() => router.refresh()}>Refresh Page</Button>
				<ButtonBack />
			</div>
		</section>
	);
}
