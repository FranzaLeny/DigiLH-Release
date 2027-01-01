import { ArrowRightIcon, CalendarIcon, ClockIcon } from 'lucide-react';
import { cacheTag } from 'next/cache';

import { getBeritaList, populateHeadlineNews } from '@/features/layanan/berita/service';
import { Button } from '@/shared/components/ui/button';
import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS } from '@/shared/constants/status';
import { formatDistanceToNow } from '@/shared/utils/date';

type NewsSectionProps = { badge?: string; title?: string; description?: string };

export const NewsSection = async ({
	badge = 'Kabar & Kegiatan Lapangan',
	title = 'Berita & Informasi Terkini',
	description = 'Publikasi resmi program aksi lapangan, sosialisasi pelestarian alam, dan agenda kedinasan terbaru.'
}: NewsSectionProps) => {
	'use cache';
	cacheTag('news', 'berita');
	const data = await getBeritaList({ limit: 3, sort: 'publishedAt', status: STATUS.PUBLISHED })
		.then(({ items }) => (items.length > 0 ? items?.map(populateHeadlineNews) : null))
		.catch(() => null);

	if (!data) return null;
	return (
		<section
			aria-labelledby='news-heading'
			className='border-border/40 bg-muted/15 w-full border-b py-14 md:py-20'
			id='news'
		>
			<div className='layout-content mx-auto px-4 sm:px-6'>
				{/* Header with Title & Action Button */}
				<div className='mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
					<div>
						<Badge
							className='mb-2 rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
							variant='default'
						>
							{badge}
						</Badge>
						<h2
							className='text-foreground text-2xl font-bold tracking-tight sm:text-3xl'
							id='news-heading'
						>
							{title}
						</h2>
						<p className='text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base'>{description}</p>
					</div>

					<Button
						className='border-border bg-card text-foreground hover:bg-accent w-fit font-semibold'
						nativeButton={false}
						render={<Link href='/berita' prefetch={true} scroll />}
						size='sm'
						variant='outline'
					>
						<span>Lihat Semua Berita</span>
						<ArrowRightIcon className='ml-1.5 h-4 w-4' />
					</Button>
				</div>

				{/* 3-Card News Grid */}
				<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
					{data.map((news) => (
						<Link
							className='group border-border/70 bg-card flex flex-col justify-between overflow-hidden rounded-xl border shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-800/60 hover:shadow-md dark:hover:border-emerald-500/60'
							href={`/berita/${news.slug}`}
							key={news.id}
							prefetch={true}
							scroll
						>
							<div className='flex flex-col'>
								{/* News Image Thumbnail */}
								<div className='bg-muted relative aspect-video w-full overflow-hidden'>
									<ImageStorage
										alt={news.title}
										className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-105'
										height={400}
										src={news.imageUrl}
										width={600}
									/>
								</div>

								<div className='flex flex-1 flex-col p-5 sm:p-6'>
									{/* Meta Info */}
									<div className='text-muted-foreground mb-3 flex flex-wrap items-center gap-2 text-[11px]'>
										<span className='rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'>
											{news.category}
										</span>
										<span className='flex items-center gap-1'>
											<CalendarIcon className='h-3 w-3 text-emerald-700 dark:text-emerald-400' />
											<span>{formatDistanceToNow(news.date)}</span>
										</span>
									</div>

									{/* Title */}
									<h3 className='text-foreground text-base leading-snug font-bold transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400'>
										{news.title}
									</h3>

									{/* Excerpt */}
									<p className='text-muted-foreground mt-2.5 line-clamp-3 text-xs leading-relaxed'>
										{news.excerpt}
									</p>
								</div>
							</div>
							{/* Footer of Card */}
							<div className='border-border/60 bg-muted/20 flex items-center justify-between border-t px-5 py-3 text-xs'>
								<div className='text-muted-foreground flex items-center gap-1.5 text-[11px]'>
									<ClockIcon className='h-3 w-3' />
									<span>{news.readTime}</span>
								</div>
								<div className='flex items-center gap-1 text-xs font-semibold text-emerald-800 group-hover:underline dark:text-emerald-400'>
									<span>Baca Artikel</span>
									<ArrowRightIcon className='h-3 w-3 transition-transform group-hover:translate-x-0.5' />
								</div>
							</div>
						</Link>
					))}
				</div>

				<div className='mt-8 text-center md:hidden'>
					<Button
						className='w-full font-semibold'
						nativeButton={false}
						render={<Link href='/berita' prefetch={true} scroll />}
						variant='outline'
					>
						<span>Lihat Semua Berita</span>
						<ArrowRightIcon className='ml-1.5 size-4' />
					</Button>
				</div>
			</div>
		</section>
	);
};
