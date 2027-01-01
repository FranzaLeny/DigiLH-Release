import { FileQuestionIcon, HomeIcon } from 'lucide-react';
import type { Metadata } from 'next';

import { TITLES } from '@/features/sistem/site-settings/constants';
import { ButtonBack } from '@/shared/components/ui/button-back';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle
} from '@/shared/components/ui/shadcn/card';

export const metadata: Metadata = { title: TITLES.notFound };

export default function NotFound() {
	return (
		<section className='layout-content flex min-h-[70svh] items-center justify-center py-12'>
			<Card className='w-full max-w-md text-center shadow-sm'>
				<CardHeader className='items-center pb-2'>
					<div className='bg-muted text-muted-foreground mb-2 flex size-12 items-center justify-center rounded-full'>
						<FileQuestionIcon className='size-6' />
					</div>
					<CardTitle className='text-lg'>404 - Halaman Tidak Ditemukan</CardTitle>
				</CardHeader>
				<CardContent className='text-muted-foreground text-sm'>
					Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
				</CardContent>
				<CardFooter className='justify-center gap-2'>
					<Button nativeButton={false} render={<Link href='/' prefetch={false} />}>
						<HomeIcon className='size-4' />
						Beranda
					</Button>
					<ButtonBack />
				</CardFooter>
			</Card>
		</section>
	);
}
