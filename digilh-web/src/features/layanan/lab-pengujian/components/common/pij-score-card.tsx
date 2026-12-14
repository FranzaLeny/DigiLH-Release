'use client';

import { CheckCircle2Icon, InfoIcon, XCircleIcon } from 'lucide-react';

import { Card, CardContent } from '@/shared/components/ui/shadcn/card';
import { cn } from '@/shared/utils/css';
import { STATUS_MUTU_CONFIG } from '../../constants';
import type { StatusMutuPij } from '../../types';

type PijScoreCardProps = {
	skorPij?: string | number | null;
	meanRatio?: number;
	maxRatio?: number;
	statusMutu?: StatusMutuPij | string | null;
	totalParameters?: number;
	memenuhiCount?: number;
	tidakMemenuhiCount?: number;
	className?: string;
};

export const PijScoreCard = ({
	skorPij,
	meanRatio,
	maxRatio,
	statusMutu,
	totalParameters = 0,
	memenuhiCount = 0,
	tidakMemenuhiCount = 0,
	className
}: PijScoreCardProps) => {
	const key = (statusMutu?.toUpperCase() as StatusMutuPij) || 'MEMENUHI';
	const config = STATUS_MUTU_CONFIG[key] || STATUS_MUTU_CONFIG.MEMENUHI;

	const parsedScore =
		skorPij !== undefined && skorPij !== null && skorPij !== '' ? Number(skorPij) : 0;
	const numScore = Number.isNaN(parsedScore) ? 0 : parsedScore;

	return (
		<Card className={cn('overflow-hidden border shadow-xs', config.borderClass, className)}>
			<CardContent className='space-y-4 pt-4'>
				<div className='grid grid-cols-1 items-center gap-4 md:grid-cols-3'>
					<div className='bg-background flex flex-col items-center justify-center rounded-lg border p-4 text-center'>
						<span className='text-muted-foreground text-xs font-medium tracking-wider uppercase'>
							Nilai Skor Indeks (Pij)
						</span>
						<span
							className={cn('mt-1 font-mono text-3xl font-extrabold tracking-tight', config.textClass)}
						>
							{numScore.toFixed(4)}
						</span>
						<span className='text-muted-foreground mt-1 text-xs'>
							Rentang Kategori: {config.pijRange}
						</span>
					</div>

					<div className='space-y-2 text-sm md:col-span-2'>
						<div className='text-foreground flex items-center gap-1.5 font-medium'>
							<InfoIcon className='text-muted-foreground size-4' />
							<span>Kesimpulan Status Mutu:</span>
							<span className={cn('font-semibold', config.textClass)}>{config.label}</span>
						</div>
						<p className='text-muted-foreground text-xs leading-relaxed'>{config.description}</p>

						<div className='flex flex-wrap items-center gap-4 border-t pt-2 text-xs'>
							{meanRatio !== undefined && (
								<span className='text-muted-foreground'>
									(Ci/Lij) Rata-rata:{' '}
									<strong className='text-foreground font-mono'>{meanRatio.toFixed(4)}</strong>
								</span>
							)}
							{maxRatio !== undefined && (
								<span className='text-muted-foreground'>
									(Ci/Lij) Maksimum:{' '}
									<strong className='text-foreground font-mono'>{maxRatio.toFixed(4)}</strong>
								</span>
							)}
							{totalParameters > 0 && (
								<>
									<span className='text-muted-foreground'>
										Total Parameter: <strong className='text-foreground'>{totalParameters}</strong>
									</span>
									<span className='inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400'>
										<CheckCircle2Icon className='size-3.5' />
										Memenuhi: <strong>{memenuhiCount}</strong>
									</span>
									<span className='inline-flex items-center gap-1 text-rose-600 dark:text-rose-400'>
										<XCircleIcon className='size-3.5' />
										Melampaui Baku Mutu: <strong>{tidakMemenuhiCount}</strong>
									</span>
								</>
							)}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
};
