import { AlertTriangleIcon, HomeIcon, RotateCcwIcon } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import { Button, buttonVariants } from '@/shared/components/ui/shadcn/button';
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle
} from '@/shared/components/ui/shadcn/card';

type ErrorFallbackProps = { digest?: string | null; onRetry: () => void; useNativeLink?: boolean };

export const extractErrorDigest = (error: unknown): string | null => {
	if (error instanceof Error && 'digest' in error && typeof error.digest === 'string') {
		return error.digest;
	}
	return null;
};

export const ErrorFallback = ({ digest, onRetry, useNativeLink = false }: ErrorFallbackProps) => {
	return (
		<Card className='w-full max-w-md text-center shadow-sm'>
			<CardHeader className='items-center pb-2'>
				<div className='bg-destructive/10 text-destructive mb-2 flex size-12 items-center justify-center rounded-full'>
					<AlertTriangleIcon className='size-6' />
				</div>
				<CardTitle className='text-lg'>Terjadi Kesalahan</CardTitle>
			</CardHeader>
			<CardContent className='space-y-2 text-sm'>
				<p className='text-muted-foreground'>
					Maaf, halaman mengalami gangguan saat dimuat. Silakan coba muat ulang atau kembali ke beranda.
				</p>
				{digest && <p className='text-muted-foreground font-mono text-xs'>Kode Referensi: {digest}</p>}
			</CardContent>
			<CardFooter className='justify-center gap-2'>
				<Button onClick={onRetry} type='button'>
					<RotateCcwIcon className='size-4' />
					Coba Lagi
				</Button>
				{useNativeLink ? (
					<a className={buttonVariants({ variant: 'outline' })} href='/'>
						<HomeIcon className='size-4' />
						Beranda
					</a>
				) : (
					<Button nativeButton={false} render={<Link href='/' prefetch={false} />} variant='outline'>
						<HomeIcon className='size-4' />
						Beranda
					</Button>
				)}
			</CardFooter>
		</Card>
	);
};
