import { ChevronRightIcon, FolderIcon } from 'lucide-react';

import { CommandItem } from '@/shared/components/ui/shadcn/command';
import type { SearchMenuItem } from '../../types';

type SearchItemProps = {
	item: SearchMenuItem;
	onSelect: (item: SearchMenuItem) => void;
	query?: string;
};

export const SearchItem = ({ item, onSelect, query }: SearchItemProps) => {
	const Icon = item.icon ?? FolderIcon;
	const trimmedQuery = query?.trim().toLowerCase() ?? '';

	const matchedKeywords = trimmedQuery
		? item.keywords.filter((keyword) => keyword.toLowerCase().includes(trimmedQuery)).slice(0, 3)
		: [];

	return (
		<CommandItem
			className='data-selected:bg-primary/10 data-selected:text-primary items-start gap-3 rounded-lg px-3 py-2.5 [&>svg]:hidden'
			onSelect={() => onSelect(item)}
			value={item.id}
		>
			<div className='border-border/60 bg-muted/50 text-muted-foreground group-data-selected/command-item:border-primary/30 group-data-selected/command-item:bg-primary/20 group-data-selected/command-item:text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border transition-colors'>
				<Icon className='size-4' />
			</div>

			<div className='flex min-w-0 flex-1 flex-col gap-0.5'>
				<div className='flex items-center gap-2'>
					<span className='group-data-selected/command-item:text-primary truncate text-sm font-medium'>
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
				<ChevronRightIcon className='text-muted-foreground/50 group-data-selected/command-item:text-primary size-4 transition-transform group-data-selected/command-item:translate-x-0.5' />
			</div>
		</CommandItem>
	);
};
