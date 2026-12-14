'use client';

import { CalendarIcon, ClockIcon, EyeIcon, UserIcon } from 'lucide-react';

import { ImageStorage } from '@/shared/components/ui/image';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { cn } from '@/shared/utils/css';
import { formatLongDate } from '@/shared/utils/date';
import type { BeritaListItem } from '../../types';

type BeritaCardProps = { data: BeritaListItem; className?: string };

export const BeritaCard = ({ data, className }: BeritaCardProps) => {
	const formattedDate = formatLongDate(data.publishedAt || data.createdAt);

	// Estimate read time based on summary and typical 200 wpm
	const wordCount = (data.ringkasan || '').split(/\s+/).length + 150;
	const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

	return (
		<Link
			className={cn(
				'group border-border/70 bg-card flex flex-col justify-between overflow-hidden rounded-xl border shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-700/60 hover:shadow-lg dark:hover:border-emerald-500/60',
				className
			)}
			href={`/berita/${data.slug}`}
			prefetch={true}
		>
			<div className='flex flex-col'>
				<div className='bg-muted relative aspect-video w-full overflow-hidden'>
					<ImageStorage
						alt={data.judul}
						className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
						height={400}
						src={data.gambarSampul || '/images/landing/program-edukasi.webp'}
						width={600}
					/>
					{data.apakahHeadline && (
						<div className='absolute top-3 left-3'>
							<Badge className='bg-amber-500 font-semibold text-white shadow-xs hover:bg-amber-600'>
								Headline
							</Badge>
						</div>
					)}
				</div>
				{/* Content */}
				<div className='flex flex-1 flex-col p-5'>
					<div className='text-muted-foreground mb-3 flex flex-wrap items-center gap-2 text-xs'>
						{data.kategori && (
							<span className='rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'>
								{data.kategori.nama}
							</span>
						)}
						<span className='flex items-center gap-1 text-[11px]'>
							<CalendarIcon className='text-muted-foreground size-3' />
							<span>{formattedDate}</span>
						</span>
					</div>

					<h3 className='text-foreground line-clamp-2 text-base leading-snug font-bold transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-400'>
						{data.judul}
					</h3>

					<p className='text-muted-foreground mt-2 line-clamp-3 text-xs leading-relaxed'>
						{data.ringkasan}
					</p>
				</div>
			</div>

			{/* Footer */}
			<div className='border-border/60 bg-muted/20 text-muted-foreground flex items-center justify-between border-t px-5 py-3 text-xs'>
				<div className='flex items-center gap-3'>
					{data.penulis && (
						<span className='flex items-center gap-1 truncate'>
							<UserIcon className='size-3' />
							<span>{data.penulis}</span>
						</span>
					)}
					<span className='flex items-center gap-1'>
						<ClockIcon className='size-3' />
						<span>{data.waktuBaca || `${readMinutes} mnt baca`}</span>
					</span>
				</div>

				<span className='flex items-center gap-1 text-[11px]'>
					<EyeIcon className='size-3' />
					<span>{data.views || 0}</span>
				</span>
			</div>
		</Link>
	);
};
