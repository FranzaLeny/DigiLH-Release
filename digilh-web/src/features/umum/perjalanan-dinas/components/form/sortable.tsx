'use client';

import { PencilIcon, Trash2Icon } from 'lucide-react';
import { Reorder } from 'motion/react';
import { useEffect, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { cn } from '@/shared/utils/css';

export const ReorderItem = ({ value, children }: { value: unknown; children: React.ReactNode }) => {
	return (
		<Reorder.Item
			animate={{ opacity: 1 }}
			as='tr'
			className='border-y'
			exit={{ opacity: 0 }}
			initial={{ opacity: 0 }}
			value={value}
			whileDrag={{ backgroundColor: 'var(--primary-foreground)', color: 'var(--primary)' }}
		>
			{children}
		</Reorder.Item>
	);
};

type SortableTableProps<T extends { id: string }> = {
	items: T[];
	onRemovePress: (index: number) => void;
	renderRow: (item: T, index: number) => React.ReactNode;
	columns?: { header: string; className?: string }[];
	emptyMessage?: string;
	onEditPress?: (index: number) => void;
	moveItem?: (from: number, to: number) => void;
	invalid?: boolean;
};
export const SortableTable = <T extends { id: string }>(props: SortableTableProps<T>) => {
	const { items, moveItem: move, invalid } = props;
	const [localItems, setLocalItems] = useState(items);
	const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: <localItems>
	useEffect(() => {
		if (items.length !== localItems.length) {
			setLocalItems(items);
		} else {
			const a = items?.map((i) => i.id)?.join(',');
			const b = localItems?.map((i) => i.id)?.join(',');
			if (a !== b) {
				setLocalItems(items);
			}
		}
	}, [items]);

	const handleReorder = (newOrder: T[]) => {
		setLocalItems(newOrder);

		const changed = newOrder
			.map((item, newIndex) => ({
				item,
				newIndex,
				oldIndex: items.findIndex((orig) => orig.id === item.id)
			}))
			.filter(({ newIndex, oldIndex }) => oldIndex !== newIndex);

		if (changed.length === 0) return;

		let moved = changed[0];
		if (changed.length > 2) {
			const shiftCounts = new Map<number, number>();
			for (const c of changed) {
				const shift = c.newIndex - c.oldIndex;
				shiftCounts.set(shift, (shiftCounts.get(shift) || 0) + 1);
			}
			const singleShiftItem = changed.find((c) => shiftCounts.get(c.newIndex - c.oldIndex) === 1);
			if (singleShiftItem) {
				moved = singleShiftItem;
			}
		}

		move?.(moved.oldIndex, moved.newIndex);
	};

	const handleConfirmDelete = () => {
		if (deletingIndex !== null) {
			props.onRemovePress(deletingIndex);
			setDeletingIndex(null);
		}
	};

	return (
		<>
			<div className='w-full overflow-x-auto'>
				<table className={cn('w-full', invalid && 'border-destructive border')}>
					<thead>
						<tr>
							<th className='w-fit! max-w-10 min-w-0'>#</th>
							{props.columns?.map((col, i) => (
								<th className={cn(col.className, 'text-start')} key={i}>
									{col.header}
								</th>
							))}
						</tr>
					</thead>

					<Reorder.Group
						as='tbody'
						axis='y'
						className='relative space-y-2'
						onReorder={handleReorder}
						values={localItems}
					>
						{localItems?.map((item, index) => (
							<ReorderItem key={item.id} value={item}>
								<td className='max-w-fit p-2 px-1'>
									<div className='flex flex-col items-center justify-center gap-1 lg:flex-row'>
										<Button
											className='rounded-full'
											onClick={() => setDeletingIndex(index)}
											size='icon-xs'
											type='button'
											variant='destructive'
										>
											<Trash2Icon />
										</Button>
										<Button
											className='rounded-full'
											onClick={() => props.onEditPress?.(index)}
											size='icon-xs'
											type='button'
											variant='default'
										>
											<PencilIcon />
										</Button>
									</div>
								</td>
								{props.renderRow(item, index)}
							</ReorderItem>
						))}
					</Reorder.Group>
				</table>
			</div>

			<Dialog onOpenChange={(open) => !open && setDeletingIndex(null)} open={deletingIndex !== null}>
				<DialogContent aria-describedby={undefined}>
					<DialogHeader>
						<DialogTitle>Konfirmasi Hapus</DialogTitle>
						<DialogDescription>Apakah Anda yakin ingin menghapus data ini?</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button onClick={() => setDeletingIndex(null)} type='button' variant='outline'>
							Batal
						</Button>
						<Button onClick={handleConfirmDelete} type='button' variant='destructive'>
							Hapus
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
};
