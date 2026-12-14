import { ActivityIcon, CheckCircle2Icon } from 'lucide-react';

import type { KinerjaRow } from '../../types';
import { ProgressBarVisual } from './progress-bar-visual';

type IndicatorCardProps = {
	indicator: Pick<
		KinerjaRow,
		| 'id'
		| 'kode'
		| 'judul'
		| 'deskripsi'
		| 'nilai'
		| 'nilaiNumerik'
		| 'satuan'
		| 'statusLabel'
		| 'statusColor'
		| 'periode'
		| 'sumberData'
	>;
	className?: string;
};

export const IndicatorCard = ({ indicator, className = '' }: IndicatorCardProps) => {
	const getBadgeClasses = (statusColor: string) => {
		switch (statusColor) {
			case 'emerald':
				return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300/40';
			case 'blue':
				return 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 border-blue-300/40';
			case 'amber':
				return 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border-amber-300/40';
			case 'rose':
				return 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-300 border-rose-300/40';
			default:
				return 'bg-muted text-foreground border-border';
		}
	};

	return (
		<div
			className={`border-border/80 bg-card flex min-h-full flex-col justify-between rounded-xl border p-5 shadow-2xs transition-all hover:border-emerald-800/50 hover:shadow-xs ${className}`}
			key={indicator.id}
		>
			{/* Top Header of Card */}
			<div className='flex items-center justify-between pb-3'>
				<span className='text-muted-foreground text-[11px] font-semibold tracking-wider uppercase'>
					{indicator.periode}
				</span>
				<span
					className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getBadgeClasses(
						indicator.statusColor
					)}`}
				>
					<CheckCircle2Icon className='h-3 w-3' />
					<span>{indicator.statusLabel}</span>
				</span>
			</div>

			{/* Main Metric Value */}
			<div className='my-3 flex items-baseline gap-2'>
				<span className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
					{indicator.nilai}
				</span>
				<span className='text-muted-foreground text-xs font-semibold'>{indicator.satuan}</span>
			</div>

			{/* Visual Progress Bar */}
			<ProgressBarVisual
				className='mb-3'
				statusColor={indicator.statusColor}
				value={indicator.nilaiNumerik ?? indicator.nilai}
			/>

			{/* Title */}
			<h3 className='text-foreground text-sm leading-snug font-bold'>{indicator.judul}</h3>

			{/* Description */}
			<p className='text-muted-foreground mt-2 flex-1 text-xs leading-relaxed'>
				{indicator.deskripsi}
			</p>

			{/* Bottom Status Indicator */}
			<div className='border-border/60 text-muted-foreground mt-4 flex items-center gap-2 border-t pt-3 text-[11px]'>
				<ActivityIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
				<span>{indicator.sumberData || 'DLH Lembata'}</span>
			</div>
		</div>
	);
};
