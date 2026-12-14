'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui/shadcn/button';

export const ButtonBack = () => {
	const router = useRouter();
	return (
		<Button onClick={() => router.back()} variant='destructive'>
			Kembali
		</Button>
	);
};
