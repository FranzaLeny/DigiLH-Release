import type {
	EntityActionFilterValues,
	GetStagingStatusSummaryParams,
	PerencanaanEntityKey
} from '@shared/types/perencanaan-summary';
import {
	AlertCircleIcon,
	CheckCircle2Icon,
	DownloadCloudIcon,
	GitCompareIcon,
	Loader2Icon
} from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useProcessLock } from '@/hooks/use-process-lock';
import { useRencanaStatusCount } from '@/hooks/use-sipd-ri';
import { cn } from '@/lib/utils';

import { ActionFilterDialog, type ActionFilterDialogProps } from './action-filter-dialog';

interface SyncEntityCardProps {
	title: string;
	description: string;
	entity: PerencanaanEntityKey;
	filterParams: Omit<GetStagingStatusSummaryParams, 'entity'>;
	jadwal?: ActionFilterDialogProps['jadwal'];
	skpd?: ActionFilterDialogProps['skpd'];
	subGiat?: ActionFilterDialogProps['subGiat'];
	tipeStandarHarga?: ActionFilterDialogProps['tipeStandarHarga'];
	onScrap: (filters: EntityActionFilterValues) => Promise<void>;
	onCompare: () => Promise<void>;
	onSync: (filters: EntityActionFilterValues) => Promise<void>;
	isScraping: boolean;
	isComparing: boolean;
	isSyncing: boolean;
	tag?: string;
	disabled?: boolean;
	children?: React.ReactNode;
}

export const SyncEntityCard: React.FC<SyncEntityCardProps> = ({
	title,
	description,
	entity,
	filterParams,
	jadwal,
	skpd,
	subGiat,
	tipeStandarHarga,
	onScrap,
	onCompare,
	onSync,
	isScraping,
	isComparing,
	isSyncing,
	tag,
	disabled = false,
	children
}) => {
	const { isLocked, lock, unlock } = useProcessLock();
	const [actionModalMode, setActionModalMode] = useState<'scrap' | 'sync' | null>(null);
	const [enable, setEnable] = useState<boolean>(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const queryParams = { ...filterParams, entity };
	const {
		data: summary,
		isLoading,
		refetch
	} = useRencanaStatusCount(queryParams, enable && !disabled);

	const total = summary?.total ?? 0;
	const newCount = summary?.newCount ?? 0;
	const updatedCount = summary?.updatedCount ?? 0;
	const syncedCount = summary?.syncedCount ?? 0;

	const isCurrentCardBusy = isScraping || isComparing || isSyncing;
	// Hanya 1 aksi yang bisa berjalan di seluruh aplikasi dalam satu waktu
	const isActionBlocked = disabled || isLocked || isCurrentCardBusy || !enable;

	// Compare: langsung mengeksekusi komparasi hash dan meng-update summary tanpa membuka modal
	const handleCompareClick = async () => {
		if (isActionBlocked) return;
		setErrorMessage(null);
		lock(`Compare ${title}`);
		try {
			await onCompare();
			await refetch();
		} catch (err: unknown) {
			setErrorMessage(err instanceof Error ? err.message : String(err));
		} finally {
			unlock();
		}
	};

	const handleConfirmAction = async (filters: EntityActionFilterValues) => {
		setErrorMessage(null);
		const mode = actionModalMode;
		lock(`${mode === 'scrap' ? 'Scrap' : 'Sync'} ${title}`);
		try {
			if (mode === 'scrap') {
				await onScrap(filters);
			} else if (mode === 'sync') {
				await onSync(filters);
			}
			await refetch();
		} finally {
			unlock();
		}
	};

	return (
		<>
			<div
				className={cn(
					'bg-card/70 hover:border-primary/40 relative flex flex-col justify-between rounded-xl border p-4 shadow-xs backdrop-blur-xs transition-all duration-200 hover:shadow-md',
					(disabled || (isLocked && !isCurrentCardBusy)) && 'opacity-65'
				)}
				onClick={() => {
					setEnable(true);
				}}
			>
				{/* Top Section: Title & Meta */}
				<div className='flex flex-col gap-2'>
					<div className='flex items-start justify-between gap-2'>
						<div className='flex flex-col'>
							<h3 className='text-foreground flex items-center gap-1.5 text-sm font-semibold'>
								<span>{title}</span>
								{tag && (
									<Badge variant='outline' className='px-1.5 py-0 text-[10px] font-normal'>
										{tag}
									</Badge>
								)}
							</h3>
							<p className='text-muted-foreground mt-0.5 line-clamp-2 text-xs'>{description}</p>
						</div>
					</div>

					{/* Optional Custom Sub-controls (e.g. Tipe filter) */}
					{children}

					{/* Metrics Status Badges (Summary Data Berdasarkan Status) */}
					<div className='my-2 flex flex-wrap items-center gap-1.5 text-xs'>
						{isLoading ? (
							<div className='text-muted-foreground flex items-center gap-1 py-1 text-[11px]'>
								<Loader2Icon className='text-primary size-3 animate-spin' />
								<span>Memuat status...</span>
							</div>
						) : (
							<>
								<div className='bg-muted/70 text-muted-foreground inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium'>
									<span>Total:</span>
									<span className='text-foreground font-bold'>{total.toLocaleString()}</span>
								</div>

								<div
									className={cn(
										'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
										newCount > 0
											? 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400'
											: 'bg-muted/40 text-muted-foreground/60 border-transparent'
									)}
								>
									<span>Baru:</span>
									<span className='font-bold'>{newCount.toLocaleString()}</span>
								</div>

								<div
									className={cn(
										'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
										updatedCount > 0
											? 'border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400'
											: 'bg-muted/40 text-muted-foreground/60 border-transparent'
									)}
								>
									<span>Diubah:</span>
									<span className='font-bold'>{updatedCount.toLocaleString()}</span>
								</div>

								<div
									className={cn(
										'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors',
										syncedCount > 0
											? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
											: 'bg-muted/40 text-muted-foreground/60 border-transparent'
									)}
								>
									<span>Sinkron:</span>
									<span className='font-bold'>{syncedCount.toLocaleString()}</span>
								</div>
							</>
						)}
					</div>

					{errorMessage && (
						<div className='text-destructive bg-destructive/10 border-destructive/20 flex items-center gap-1.5 rounded-md border p-2 text-[11px]'>
							<AlertCircleIcon className='size-3.5 shrink-0' />
							<span className='line-clamp-2'>{errorMessage}</span>
						</div>
					)}
				</div>

				{/* 3 Action Buttons: Scrap, Compare, Sync */}
				<div className='mt-3 grid grid-cols-3 gap-1.5 border-t pt-3'>
					{/* Button 1: Scrap -> Memunculkan dialog filter & konfirmasi */}
					<Button
						variant='outline'
						size='sm'
						onClick={() => setActionModalMode('scrap')}
						disabled={isActionBlocked}
						className={cn(
							'flex h-8 items-center justify-center gap-1 px-2 text-xs font-medium',
							isActionBlocked
								? 'cursor-not-allowed opacity-50'
								: 'hover:bg-primary/10 hover:text-primary hover:border-primary/40'
						)}
						title={
							isLocked ? 'Sedang ada proses lain yang berjalan' : 'Buka dialog filter untuk scrap data'
						}
					>
						{isScraping ? (
							<Loader2Icon className='size-3.5 animate-spin' />
						) : (
							<DownloadCloudIcon className='size-3.5' />
						)}
						<span>Scrap</span>
					</Button>

					{/* Button 2: Compare -> Langsung trigger fungsi compare tanpa modal */}
					<Button
						variant='outline'
						size='sm'
						onClick={handleCompareClick}
						disabled={isActionBlocked || total === 0}
						className={cn(
							'flex h-8 items-center justify-center gap-1 px-2 text-xs font-medium',
							isActionBlocked || total === 0
								? 'cursor-not-allowed opacity-50'
								: 'hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400'
						)}
						title={
							isLocked
								? 'Sedang ada proses lain yang berjalan'
								: 'Bandingkan data dan perbarui summary status'
						}
					>
						{isComparing ? (
							<Loader2Icon className='size-3.5 animate-spin' />
						) : (
							<GitCompareIcon className='size-3.5' />
						)}
						<span>Compare</span>
					</Button>

					{/* Button 3: Sync -> Memunculkan dialog filter & konfirmasi */}
					<Button
						variant='default'
						size='sm'
						onClick={() => setActionModalMode('sync')}
						disabled={isActionBlocked || total === 0}
						className={cn(
							'flex h-8 items-center justify-center gap-1 px-2 text-xs font-medium',
							isActionBlocked || total === 0
								? 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
								: 'bg-primary text-primary-foreground hover:bg-primary/90'
						)}
						title={
							isLocked ? 'Sedang ada proses lain yang berjalan' : 'Buka dialog filter untuk sync data'
						}
					>
						{isSyncing ? (
							<Loader2Icon className='size-3.5 animate-spin' />
						) : (
							<CheckCircle2Icon className='size-3.5' />
						)}
						<span>Sync</span>
					</Button>
				</div>
			</div>

			{/* Dialog Filter Konfirmasi untuk Scrap dan Sync */}
			{actionModalMode && (
				<ActionFilterDialog
					isOpen={Boolean(actionModalMode)}
					onClose={() => setActionModalMode(null)}
					mode={actionModalMode}
					title={title}
					jadwal={
						jadwal
							? {
									isRequired: jadwal.isRequired ?? true,
									initialId: jadwal.initialId ?? filterParams.idJadwal
								}
							: undefined
					}
					skpd={
						skpd
							? { isRequired: skpd.isRequired ?? false, initialId: skpd.initialId ?? filterParams.idSkpd }
							: undefined
					}
					subGiat={
						subGiat
							? {
									isRequired: subGiat.isRequired ?? false,
									initialId: subGiat.initialId ?? filterParams.idSubGiat
								}
							: undefined
					}
					tipeStandarHarga={
						tipeStandarHarga || entity === 'standarHarga'
							? {
									isRequired: tipeStandarHarga?.isRequired ?? true,
									initialTipe:
										tipeStandarHarga?.initialTipe ??
										(filterParams.tipeStandarHarga as 'SSH' | 'HSPK' | 'ASB' | 'SBU' | 'ALL') ??
										'SSH'
								}
							: undefined
					}
					onConfirm={handleConfirmAction}
					isSubmitting={actionModalMode === 'scrap' ? isScraping : isSyncing}
				/>
			)}
		</>
	);
};
