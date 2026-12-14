import type {
	GetStagingStatusSummaryParams,
	PerencanaanEntityKey
} from '@shared/types/perencanaan-summary';
import {
	CheckCircle2Icon,
	CheckSquareIcon,
	DownloadCloudIcon,
	FilterIcon,
	Loader2Icon,
	RefreshCwIcon
} from 'lucide-react';
import type React from 'react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/shadcn/dialog';
import { useRencanaCompareItems } from '@/hooks/use-sipd-ri';
import { cn } from '@/lib/utils';

interface CompareResultModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	entity: PerencanaanEntityKey;
	filterParams: Omit<GetStagingStatusSummaryParams, 'entity'>;
	onSync: (ids?: number[]) => Promise<void>;
	isSyncing: boolean;
}

type TabFilter = 'unSynced' | 'all' | 'synced';

export const CompareResultModal: React.FC<CompareResultModalProps> = ({
	isOpen,
	onClose,
	title,
	entity,
	filterParams,
	onSync,
	isSyncing
}) => {
	const [activeTab, setActiveTab] = useState<TabFilter>('unSynced');
	const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

	const queryParams = useMemo(
		() => ({
			...filterParams,
			entity,
			statusFilter: activeTab === 'all' ? undefined : activeTab,
			limit: 300
		}),
		[filterParams, entity, activeTab]
	);

	const { data, isLoading, isFetching, refetch } = useRencanaCompareItems(queryParams, isOpen);

	const items = data?.items ?? [];
	const summary = data?.summary ?? { total: 0, newCount: 0, updatedCount: 0, syncedCount: 0 };
	const unSyncedTotal = summary.newCount + summary.updatedCount;

	const isAllSelected = useMemo(() => {
		if (items.length === 0) return false;
		return items.every((item) => selectedIds.has(item.id));
	}, [items, selectedIds]);

	const handleToggleSelectAll = () => {
		if (isAllSelected) {
			setSelectedIds(new Set());
		} else {
			setSelectedIds(new Set(items.map((i) => i.id)));
		}
	};

	const handleToggleSelect = (id: number) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	const handleSyncSelected = async () => {
		if (selectedIds.size === 0 || isSyncing) return;
		await onSync(Array.from(selectedIds));
		setSelectedIds(new Set());
		await refetch();
	};

	const handleSyncAllChanged = async () => {
		if (unSyncedTotal === 0 || isSyncing) return;
		await onSync(undefined);
		setSelectedIds(new Set());
		await refetch();
	};

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogContent className='flex max-h-[88vh] max-w-4xl flex-col p-6 sm:max-w-4xl'>
				<DialogHeader className='border-b pb-3'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center gap-2'>
							<RefreshCwIcon className='text-primary size-5 animate-pulse' />
							<DialogTitle className='text-lg font-bold'>Hasil Komparasi: {title}</DialogTitle>
						</div>
						<div className='flex items-center gap-2'>
							<Badge variant='outline' className='font-mono text-xs'>
								Total: {summary.total}
							</Badge>
							<Badge
								variant='default'
								className='border border-amber-500/30 bg-amber-500/15 text-xs text-amber-700 dark:text-amber-400'
							>
								Baru: {summary.newCount}
							</Badge>
							<Badge
								variant='default'
								className='border border-blue-500/30 bg-blue-500/15 text-xs text-blue-700 dark:text-blue-400'
							>
								Diubah: {summary.updatedCount}
							</Badge>
							<Badge
								variant='default'
								className='border border-emerald-500/30 bg-emerald-500/15 text-xs text-emerald-700 dark:text-emerald-400'
							>
								Sinkron: {summary.syncedCount}
							</Badge>
						</div>
					</div>
				</DialogHeader>

				{/* Filter Tabs & Quick Action Bar */}
				<div className='flex items-center justify-between pt-2 pb-1 text-xs'>
					<div className='bg-muted/60 flex items-center gap-1.5 rounded-lg border p-1'>
						<button
							type='button'
							onClick={() => setActiveTab('unSynced')}
							className={cn(
								'flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all',
								activeTab === 'unSynced'
									? 'bg-background text-foreground font-semibold shadow-xs'
									: 'text-muted-foreground hover:text-foreground'
							)}
						>
							<FilterIcon className='size-3.5' />
							<span>Perlu Sync</span>
							<span className='py-0.2 bg-primary/10 text-primary rounded-full px-1.5 text-[10px]'>
								{unSyncedTotal}
							</span>
						</button>
						<button
							type='button'
							onClick={() => setActiveTab('all')}
							className={cn(
								'rounded-md px-3 py-1 font-medium transition-all',
								activeTab === 'all'
									? 'bg-background text-foreground font-semibold shadow-xs'
									: 'text-muted-foreground hover:text-foreground'
							)}
						>
							Semua ({summary.total})
						</button>
						<button
							type='button'
							onClick={() => setActiveTab('synced')}
							className={cn(
								'rounded-md px-3 py-1 font-medium transition-all',
								activeTab === 'synced'
									? 'bg-background text-foreground font-semibold shadow-xs'
									: 'text-muted-foreground hover:text-foreground'
							)}
						>
							Sudah Sinkron ({summary.syncedCount})
						</button>
					</div>

					<div className='flex items-center gap-2'>
						{isFetching && (
							<span className='text-muted-foreground flex items-center gap-1'>
								<Loader2Icon className='size-3.5 animate-spin' />
								Memuat...
							</span>
						)}
					</div>
				</div>

				{/* Data Items List */}
				<div className='bg-card/50 max-h-[50vh] min-h-60 flex-1 overflow-y-auto rounded-lg border'>
					{isLoading ? (
						<div className='text-muted-foreground flex h-48 flex-col items-center justify-center gap-2'>
							<Loader2Icon className='text-primary size-6 animate-spin' />
							<span>Memuat rincian hasil komparasi data...</span>
						</div>
					) : items.length === 0 ? (
						<div className='text-muted-foreground flex h-48 flex-col items-center justify-center gap-2'>
							<CheckCircle2Icon className='size-8 text-emerald-500' />
							<span className='text-foreground font-medium'>Tidak ada data pada filter ini</span>
							<span className='text-xs'>
								{activeTab === 'unSynced'
									? 'Seluruh data sudah tersinkronisasi dengan baik.'
									: 'Belum ada data di database staging.'}
							</span>
						</div>
					) : (
						<table className='w-full text-left text-xs'>
							<thead className='bg-muted/90 text-muted-foreground sticky top-0 z-10 border-b text-[10px] uppercase backdrop-blur-xs'>
								<tr>
									<th className='w-10 p-2 text-center'>
										<input
											type='checkbox'
											checked={isAllSelected}
											onChange={handleToggleSelectAll}
											className='border-muted-foreground/30 cursor-pointer rounded'
										/>
									</th>
									<th className='w-36 p-2'>Kode / ID</th>
									<th className='p-2'>Nama / Deskripsi</th>
									{items.some((i) => Boolean(i.info)) && <th className='p-2'>Info / Pagu</th>}
									<th className='w-28 p-2 text-center'>Status</th>
								</tr>
							</thead>
							<tbody className='divide-border/50 divide-y'>
								{items.map((item) => {
									const isSelected = selectedIds.has(item.id);
									return (
										<tr
											key={item.id}
											onClick={() => handleToggleSelect(item.id)}
											className={cn(
												'hover:bg-muted/40 cursor-pointer transition-colors',
												isSelected && 'bg-primary/5'
											)}
										>
											<td className='p-2 text-center' onClick={(e) => e.stopPropagation()}>
												<input
													type='checkbox'
													checked={isSelected}
													onChange={() => handleToggleSelect(item.id)}
													className='border-muted-foreground/30 cursor-pointer rounded'
												/>
											</td>
											<td className='text-muted-foreground p-2 font-mono text-[11px] font-medium'>
												{item.kode || '-'}
											</td>
											<td className='text-foreground p-2 font-medium'>{item.nama}</td>
											{items.some((i) => Boolean(i.info)) && (
												<td className='text-muted-foreground p-2 text-[11px]'>{item.info || '-'}</td>
											)}
											<td className='p-2 text-center'>
												{item.status === 'new' && (
													<Badge
														variant='default'
														className='border border-amber-500/30 bg-amber-500/20 px-1.5 py-0 text-[10px] text-amber-700 dark:text-amber-400'
													>
														Baru
													</Badge>
												)}
												{item.status === 'updated' && (
													<Badge
														variant='default'
														className='border border-blue-500/30 bg-blue-500/20 px-1.5 py-0 text-[10px] text-blue-700 dark:text-blue-400'
													>
														Diubah
													</Badge>
												)}
												{item.status === 'synced' && (
													<Badge
														variant='default'
														className='border border-emerald-500/30 bg-emerald-500/20 px-1.5 py-0 text-[10px] text-emerald-700 dark:text-emerald-400'
													>
														Sinkron
													</Badge>
												)}
												{!['new', 'updated', 'synced'].includes(item.status) && (
													<Badge variant='outline' className='px-1.5 py-0 text-[10px]'>
														{item.status}
													</Badge>
												)}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					)}
				</div>

				<DialogFooter className='mt-2 flex items-center justify-between border-t pt-3 sm:justify-between'>
					<div className='text-muted-foreground flex items-center gap-2 text-xs'>
						{selectedIds.size > 0 ? (
							<span className='text-primary font-semibold'>
								{selectedIds.size} item dipilih dari {items.length}
							</span>
						) : (
							<span>Menampilkan {items.length} data komparasi</span>
						)}
					</div>
					<div className='flex items-center gap-2'>
						<Button variant='outline' size='sm' onClick={onClose} disabled={isSyncing}>
							Tutup
						</Button>
						{selectedIds.size > 0 && (
							<Button
								variant='default'
								size='sm'
								onClick={handleSyncSelected}
								disabled={isSyncing}
								className='gap-1.5'
							>
								{isSyncing ? (
									<Loader2Icon className='size-3.5 animate-spin' />
								) : (
									<CheckSquareIcon className='size-3.5' />
								)}
								<span>Sync Terpilih ({selectedIds.size})</span>
							</Button>
						)}
						<Button
							variant='default'
							size='sm'
							onClick={handleSyncAllChanged}
							disabled={isSyncing || unSyncedTotal === 0}
							className='bg-primary text-primary-foreground hover:bg-primary/90 gap-1.5'
						>
							{isSyncing ? (
								<Loader2Icon className='size-3.5 animate-spin' />
							) : (
								<DownloadCloudIcon className='size-3.5' />
							)}
							<span>Sync Semua Perubahan ({unSyncedTotal})</span>
						</Button>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
