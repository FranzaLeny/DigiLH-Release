'use client';
import { ChevronRightIcon, FolderIcon } from 'lucide-react';

import { cn } from '@/shared/utils/css';
import type { SearchMenuItem } from '../../types';

type SearchItemProps = {
	item: SearchMenuItem;
	isActive: boolean;
	onSelect: (item: SearchMenuItem) => void;
	onMouseEnter: () => void;
	query?: string;
};

export const SearchItem = ({ item, isActive, onSelect, onMouseEnter, query }: SearchItemProps) => {
	const Icon = item.icon ?? FolderIcon;
	const trimmedQuery = query?.trim().toLowerCase() ?? '';

	const matchedKeywords = trimmedQuery
		? item.keywords.filter((keyword) => keyword.toLowerCase().includes(trimmedQuery)).slice(0, 3)
		: [];

	return (
		<div
			className={cn(
				'group flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 transition-colors',
				isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted/70'
			)}
			onClick={() => onSelect(item)}
			onKeyDown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					onSelect(item);
				}
			}}
			onMouseEnter={onMouseEnter}
			role='option'
			tabIndex={-1}
		>
			<div
				className={cn(
					'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border transition-colors',
					isActive
						? 'border-primary/30 bg-primary/20 text-primary'
						: 'border-border/60 bg-muted/50 text-muted-foreground group-hover:text-foreground'
				)}
			>
				<Icon className='size-4' />
			</div>

			<div className='flex min-w-0 flex-1 flex-col gap-0.5'>
				<div className='flex items-center gap-2'>
					<span className={cn('truncate text-sm font-medium', isActive && 'text-primary')}>
						{item.title}
					</span>
					{item.parentTitle && (
						<span className='bg-muted py-0.2 text-muted-foreground shrink-0 rounded px-1.5 text-[11px]'>
							{item.parentTitle}
						</span>
					)}
				</div>

				{item.description && (
					<p className='text-muted-foreground line-clamp-1 text-xs leading-relaxed'>
						{item.description}
					</p>
				)}

				{matchedKeywords.length > 0 && (
					<div className='mt-1 flex flex-wrap gap-1'>
						{matchedKeywords.map((keyword) => (
							<span
								className='border-primary/20 bg-primary/5 py-0.2 text-primary rounded border px-1 font-mono text-[10px]'
								key={keyword}
							>
								{keyword}
							</span>
						))}
					</div>
				)}
			</div>

			<div className='flex shrink-0 items-center self-center pl-1'>
				<ChevronRightIcon
					className={cn(
						'text-muted-foreground/50 size-4 transition-transform',
						isActive && 'text-primary translate-x-0.5'
					)}
				/>
			</div>
		</div>
	);
};
