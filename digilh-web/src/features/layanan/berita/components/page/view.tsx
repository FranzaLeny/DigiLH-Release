'use client';

import { generateHTML } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import {
	ArrowLeftIcon,
	CalendarIcon,
	ClockIcon,
	EditIcon,
	EyeIcon,
	TagIcon,
	UserIcon
} from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { PageLoading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { StatusBadge } from '@/shared/components/ui/status';
import { formatLongDate } from '@/shared/utils/date';
import { sanitizeHtml } from '@/shared/utils/sanitize-html';
import { PATHNAME } from '../../constants';
import { useGetBeritaDetail } from '../../hooks';
import { getBeritaActions } from '../../service';

export const BeritaViewPage = () => {
	const { beritaId } = useParams<{ beritaId: string }>();
	const router = useRouter();
	const { data, isFetching } = useGetBeritaDetail(beritaId);
	const { user, isPending } = useSessionContext();
	const htmlContent = useMemo(() => {
		if (!data?.konten) return '';
		try {
			return sanitizeHtml(generateHTML(data.konten, [StarterKit]));
		} catch {
			return '';
		}
	}, [data?.konten]);

	if (isPending || isFetching) return <PageLoading />;

	const permissions = getBeritaActions({ status: data?.status, userRole: user?.role });
	if (!data || !permissions.has('view')) return notFound();

	const formattedDate = formatLongDate(data.publishedAt || data.createdAt);

	return (
		<div className='mx-auto max-w-4xl space-y-6 p-4 sm:p-6'>
			{/* Top Action Bar */}
			<div className='flex items-center justify-between border-b pb-4'>
				<Button onClick={() => router.push(PATHNAME)} size='sm' variant='outline'>
					<ArrowLeftIcon className='mr-1.5 size-4' />
					Kembali ke Daftar
				</Button>
				{permissions.has('edit') && (
					<div className='flex items-center gap-2'>
						<StatusBadge status={data.status} />
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/edit`} prefetch={false} />}
							size='sm'
						>
							<EditIcon className='mr-1.5 size-4' />
							Ubah Berita
						</Button>
					</div>
				)}
			</div>

			{/* Article Card */}
			<article className='bg-card space-y-6 rounded-xl border p-6 shadow-xs sm:p-8'>
				{/* Metadata Badges */}
				<div className='text-muted-foreground flex flex-wrap items-center gap-3 text-xs'>
					{data.kategori && <Badge variant='secondary'>{data.kategori.nama}</Badge>}
					{data.apakahHeadline && <Badge className='bg-amber-500 text-white'>Headline</Badge>}
					<span className='flex items-center gap-1.5'>
						<CalendarIcon className='text-muted-foreground size-3.5' />
						<span>{formattedDate}</span>
					</span>
					{data.penulis && (
						<span className='flex items-center gap-1.5'>
							<UserIcon className='text-muted-foreground size-3.5' />
							<span>{data.penulis}</span>
						</span>
					)}
					{data.waktuBaca && (
						<span className='flex items-center gap-1.5'>
							<ClockIcon className='text-muted-foreground size-3.5' />
							<span>{data.waktuBaca}</span>
						</span>
					)}
					<span className='flex items-center gap-1.5'>
						<EyeIcon className='text-muted-foreground size-3.5' />
						<span>{data.views || 0} tayangan</span>
					</span>
				</div>

				{/* Title */}
				<h1 className='text-foreground text-2xl leading-tight font-bold sm:text-3xl lg:text-4xl'>
					{data.judul}
				</h1>

				{/* Summary Box */}
				{data.ringkasan && (
					<div className='border-primary bg-muted/40 text-foreground rounded-lg border-l-4 p-4 text-sm font-medium italic sm:text-base'>
						{data.ringkasan}
					</div>
				)}

				{/* Cover Image */}
				{data.gambarSampul && (
					<div className='space-y-2'>
						<div className='bg-muted relative aspect-video w-full overflow-hidden rounded-xl border'>
							<ImageStorage
								alt={data.judul}
								className='h-full w-full object-cover'
								height={600}
								src={data.gambarSampul}
								width={1000}
							/>
						</div>
						{data.captionGambar && (
							<p className='text-muted-foreground text-center text-xs italic'>{data.captionGambar}</p>
						)}
					</div>
				)}

				{/* Body Content */}
				{htmlContent ? (
					<div
						className='prose dark:prose-invert max-w-none pt-4'
						// biome-ignore lint/security/noDangerouslySetInnerHtml: TipTap rendered HTML
						dangerouslySetInnerHTML={{ __html: htmlContent }}
					/>
				) : (
					<p className='text-muted-foreground text-sm italic'>Tidak ada konten artikel.</p>
				)}

				{/* Tags */}
				{data.tags && data.tags.length > 0 && (
					<div className='flex flex-wrap items-center gap-2 border-t pt-6'>
						<TagIcon className='text-muted-foreground size-4' />
						<span className='text-muted-foreground text-xs font-medium'>Tagar:</span>
						{data.tags.map((tag) => (
							<Badge key={tag} variant='outline'>
								#{tag}
							</Badge>
						))}
					</div>
				)}
			</article>
		</div>
	);
};
