'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { cn } from '@/shared/utils/css';
import { TableHead } from '../shadcn/table';

const TableHeadSort = ({
	children,
	className,
	columnName,
	removeSearchParams = [],
	disableWhenSearch = true,
	firstSort = 'asc',
	...props
}: React.ComponentProps<typeof TableHead> & {
	columnName: string;
	removeSearchParams?: string[];
	disableWhenSearch?: boolean;
	firstSort?: 'asc' | 'desc';
}) => {
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const router = useRouter();
	const currentSort = searchParams.get('sort');
	const isDisabled = disableWhenSearch ? searchParams.has('search') : false;
	if (isDisabled)
		return (
			<TableHead {...props} className={cn(className)}>
				{children}
			</TableHead>
		);
	const isCurrent = currentSort === columnName || currentSort === `-${columnName}`;
	const isDesc = currentSort === `-${columnName}`;

	const handleSort = () => {
		if (isDisabled) return;
		const isFirstAsc = firstSort === 'asc';
		const lastSort = isFirstAsc ? `-${columnName}` : columnName;
		let nextSort: string | null = isFirstAsc ? columnName : `-${columnName}`;
		if (currentSort === lastSort) {
			nextSort = null;
		} else if (isCurrent) {
			nextSort = lastSort;
		}

		const newSearchParams = new URLSearchParams(searchParams);
		const clears = new Set(['page', ...removeSearchParams]);
		if (disableWhenSearch) {
			clears.add('search');
		}
		clears.forEach((param) => {
			newSearchParams.delete(param);
		});

		if (nextSort) {
			newSearchParams.set('sort', nextSort);
		} else {
			newSearchParams.delete('sort');
		}
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};

	return (
		<TableHead
			aria-disabled={isDisabled}
			className={cn('hover:bg-muted/50 cursor-pointer select-none', className)}
			onClick={handleSort}
			{...props}
		>
			<div className='flex items-center gap-1'>
				<div className='text-muted-foreground/30 flex flex-col -space-y-1.5'>
					<ChevronUp className={cn('size-4', isCurrent && !isDesc && 'text-foreground')} />
					<ChevronDown className={cn('size-4', isCurrent && isDesc && 'text-foreground')} />
				</div>
				{children}
			</div>
		</TableHead>
	);
};

export { TableHeadSort };
