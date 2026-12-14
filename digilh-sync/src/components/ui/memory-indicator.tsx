import {
	ActivityIcon,
	AppWindowIcon,
	CpuIcon,
	HardDriveIcon,
	LayersIcon,
	MonitorIcon,
	ServerIcon,
	TrendingUpIcon
} from 'lucide-react';
import type React from 'react';

import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger
} from '@/components/ui/shadcn/popover';
import { formatMB, useMemoryUsage } from '@/hooks/use-memory-usage';
import { cn } from '@/lib/utils';

const getProcessLabelAndIcon = (type: string) => {
	switch (type.toLowerCase()) {
		case 'browser':
			return { label: 'Main / Backend', icon: ServerIcon, color: 'text-sky-500' };
		case 'tab':
			return { label: 'Renderer / GUI', icon: AppWindowIcon, color: 'text-indigo-500' };
		case 'gpu':
			return { label: 'GPU Acceleration', icon: MonitorIcon, color: 'text-emerald-500' };
		case 'utility':
			return { label: 'Utility Service', icon: LayersIcon, color: 'text-amber-500' };
		default:
			return { label: type, icon: HardDriveIcon, color: 'text-slate-400' };
	}
};

export const MemoryIndicator: React.FC = () => {
	const {
		current,
		history,
		totalMemoryMB,
		formattedTotalMemory,
		peakMemoryMB,
		formattedPeakMemory,
		peakTimestamp,
		processes
	} = useMemoryUsage();

	// Color threshold based on total memory in MB
	const getStatusColor = (mb: number) => {
		if (mb >= 1000) {
			return {
				bg: 'bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30',
				dot: 'bg-red-500'
			};
		}
		if (mb >= 500) {
			return {
				bg: 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30',
				dot: 'bg-amber-500'
			};
		}
		return {
			bg: 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
			dot: 'bg-emerald-500'
		};
	};

	const colors = getStatusColor(totalMemoryMB);
	const maxTotalHistory = Math.max(...history.map((h) => h.totalMemoryMB), 1);

	return (
		<Popover>
			<PopoverTrigger
				className={cn(
					'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-medium outline-hidden transition-colors select-none',
					colors.bg
				)}
				title='Klik untuk melihat rincian memori seluruh proses (GUI, GPU, Backend)'
			>
				<span className={cn('size-2 animate-pulse rounded-full', colors.dot)} />
				<CpuIcon className='size-3.5 shrink-0 opacity-80' />
				<span>{formattedTotalMemory}</span>
				{processes.length > 0 && (
					<span className='font-sans text-[10px] opacity-60'>({processes.length} proc)</span>
				)}
			</PopoverTrigger>

			<PopoverContent align='end' sideOffset={6} className='bg-card border-border w-92 p-3 shadow-lg'>
				<PopoverHeader className='border-border/60 border-b pb-2'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-2'>
							<ActivityIcon className='text-primary size-4' />
							<PopoverTitle className='text-xs font-semibold'>Penggunaan Memori (RAM)</PopoverTitle>
						</div>
					</div>
					<PopoverDescription className='text-muted-foreground mt-0.5 text-[11px]'>
						Metrik memori seluruh proses aktif
					</PopoverDescription>
				</PopoverHeader>

				<div className='flex flex-col gap-2.5 pt-2 text-xs'>
					{/* Summary Cards: Saat Ini & Maksimum (Peak) */}
					<div className='grid grid-cols-2 gap-2 font-mono text-[11px]'>
						<div className='bg-muted/40 flex flex-col gap-0.5 rounded-md p-2'>
							<span className='text-muted-foreground font-sans text-[10px]'>Total Saat Ini</span>
							<span className='text-foreground flex items-center gap-1 text-xs font-bold'>
								<CpuIcon className='text-primary size-3.5 shrink-0' />
								{formattedTotalMemory}
							</span>
						</div>
						<div className='bg-muted/40 flex flex-col gap-0.5 rounded-md border border-amber-500/20 bg-amber-500/5 p-2'>
							<div className='flex items-center justify-between'>
								<span className='text-muted-foreground font-sans text-[10px]'>Puncak Maksimum</span>
								{peakTimestamp && (
									<span className='text-muted-foreground font-mono text-[9px] font-normal'>
										{peakTimestamp}
									</span>
								)}
							</div>
							<span className='flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400'>
								<TrendingUpIcon className='size-3.5 shrink-0 text-amber-500' />
								{formattedPeakMemory}
							</span>
						</div>
					</div>

					{/* Process Breakdown List */}
					<div className='max-h-48 space-y-1.5 overflow-y-auto pr-1'>
						{processes.length === 0 ? (
							<div className='py-2 text-center text-[11px] text-slate-500 italic'>
								Menunggu data proses...
							</div>
						) : (
							processes.map((proc) => {
								const info = getProcessLabelAndIcon(proc.type);
								const Icon = info.icon;
								const percentOfTotal =
									totalMemoryMB > 0 ? Math.round((proc.memoryMB / totalMemoryMB) * 100) : 0;

								return (
									<div
										key={`${proc.pid}-${proc.type}`}
										className='bg-muted/40 flex flex-col gap-1 rounded-md p-2'
									>
										<div className='flex items-center justify-between'>
											<div className='flex items-center gap-1.5'>
												<Icon className={cn('size-3.5', info.color)} />
												<span className='text-foreground text-[11.5px] font-medium'>{info.label}</span>
												<span className='text-muted-foreground font-mono text-[10px]'>(PID: {proc.pid})</span>
											</div>
											<div className='text-foreground flex items-center gap-1 font-mono text-[11.5px] font-semibold'>
												<span>{formatMB(proc.memoryMB)}</span>
												<span className='text-muted-foreground font-sans text-[10px] font-normal'>
													({percentOfTotal}%)
												</span>
											</div>
										</div>

										{/* Progress Bar Proportion */}
										<div className='bg-secondary/80 h-1.5 w-full overflow-hidden rounded-full'>
											<div
												className='bg-primary/80 h-full rounded-full transition-all duration-300'
												style={{ width: `${Math.max(2, percentOfTotal)}%` }}
											/>
										</div>
									</div>
								);
							})
						)}
					</div>

					{/* Sparkline History Trend */}
					{history.length > 1 && (
						<div className='border-border/40 space-y-1 border-t pt-1.5'>
							<div className='text-muted-foreground flex justify-between font-sans text-[10px]'>
								<span>Tren Total Memori ({history.length} titik)</span>
								<span>Pembaruan: {current?.timestamp || '-'}</span>
							</div>
							<div className='bg-muted/30 flex h-8 w-full items-end gap-[2px] rounded-sm p-1'>
								{history.map((item, idx) => {
									const heightPercent = Math.max(
										8,
										Math.round((item.totalMemoryMB / maxTotalHistory) * 100)
									);
									const isLatest = idx === history.length - 1;
									const isPeak = item.totalMemoryMB === peakMemoryMB;

									return (
										<div
											key={`${item.timestamp}-${idx}`}
											title={`${item.timestamp}: ${formatMB(item.totalMemoryMB)}${isPeak ? ' (PUNCAK)' : ''}`}
											className={cn(
												'flex-1 rounded-[1px] transition-all duration-300',
												isPeak
													? 'bg-amber-500'
													: isLatest
														? 'bg-primary'
														: 'bg-muted-foreground/30 hover:bg-muted-foreground/60'
											)}
											style={{ height: `${heightPercent}%` }}
										/>
									);
								})}
							</div>
						</div>
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
};
