import { CheckCircle2Icon, MapPinIcon, SparklesIcon } from 'lucide-react';

import { ImageStorage } from '@/shared/components/ui/image';
import type { ProgramRow } from '../../types';

type ProgramCardProps = {
	program: Pick<
		ProgramRow,
		'id' | 'judul' | 'kategori' | 'highlight' | 'ringkasan' | 'gambarSampul'
	> &
		Partial<ProgramRow>;
	className?: string;
	actionHref?: string;
	actionText?: string;
	showAction?: boolean;
	onActionClick?: () => void;
};

export const ProgramCard = ({
	program,
	className = '',

	onActionClick
}: ProgramCardProps) => {
	return (
		<article
			className={`group border-border/70 bg-card flex flex-col justify-between overflow-hidden rounded-xl border shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-800/60 hover:shadow-md dark:hover:border-emerald-500/60 ${className}`}
			key={program.id}
			onClick={onActionClick}
		>
			<div className='flex flex-1 flex-col'>
				{/* Program Image Thumbnail */}
				<div className='bg-muted relative aspect-video w-full overflow-hidden'>
					{program.gambarSampul ? (
						<ImageStorage
							alt={program.slug || program.kategori || program.judul}
							className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-105'
							height={400}
							src={program.gambarSampul}
							width={600}
						/>
					) : (
						<div className='text-muted-foreground flex h-full w-full items-center justify-center text-xs'>
							Tidak ada gambar
						</div>
					)}
				</div>

				<div className='flex flex-1 flex-col p-5 sm:p-6'>
					{/* Category & Badge */}
					<div className='mb-3 flex items-center justify-between gap-2'>
						<span className='rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'>
							{program.kategori}
						</span>
						<SparklesIcon className='size-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
					</div>

					{/* Title */}
					<h3 className='text-foreground text-base leading-snug font-bold transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400'>
						{program.judul}
					</h3>

					{/* Summary / Ringkasan */}
					<p className='text-muted-foreground mt-2.5 line-clamp-3 text-xs leading-relaxed'>
						{program.ringkasan}
					</p>

					{/* Target Wilayah */}
					{program.targetWilayah && (
						<div className='text-muted-foreground mt-3 flex items-start gap-1.5 text-[11px]'>
							<MapPinIcon className='mt-0.5 size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400' />
							<span className='leading-tight'>{program.targetWilayah}</span>
						</div>
					)}

					{/* Highlight Metric Box - Wraps cleanly, text is never truncated */}
					{program.highlight && (
						<div className='mt-4 flex items-start gap-2 rounded-lg border border-emerald-800/15 bg-emerald-50/60 p-2.5 text-xs text-emerald-950 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-200'>
							<CheckCircle2Icon className='mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
							<span className='leading-relaxed font-medium'>{program.highlight}</span>
						</div>
					)}
				</div>
			</div>

			{/* Card Footer with Full-Width Action - Never squished or cut off
			{showAction && (
				<div className='border-border/60 bg-muted/20 border-t px-5 py-3'>
					{onActionClick ? (
						<button
							className='flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300'
							onClick={onActionClick}
							type='button'
						>
							<span>{actionText}</span>
							<ArrowRightIcon className='size-3.5 transition-transform group-hover:translate-x-1' />
						</button>
					) : (
						<Link
							className='flex w-full items-center justify-between text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300'
							href={actionHref}
							prefetch={false}
							scroll={true}
						>
							<span>{actionText}</span>
							<ArrowRightIcon className='size-3.5 transition-transform group-hover:translate-x-1' />
						</Link>
					)}
				</div>
			)} */}
		</article>
	);
};
