'use client';

import {
	ChevronDown,
	ChevronLeftIcon,
	ChevronRightIcon,
	ChevronUp,
	type LucideIcon,
	MoreVerticalIcon,
	PlusCircleIcon,
	RefreshCw,
	SearchIcon,
	XIcon
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem
} from '@/shared/components/ui/shadcn/pagination';
import { STATUS_VALUES } from '@/shared/constants/status';
import type { PaginationOpt } from '@/shared/hooks/use-pagination-query';
import { cn } from '@/shared/utils/css';
import { debounce } from '@/shared/utils/debounce';
import { Link } from './link';
import { Button } from './shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from './shadcn/dropdown-menu';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from './shadcn/input-group';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from './shadcn/select';
import { Skeleton } from './shadcn/skeleton';
import { Spinner } from './shadcn/spinner';
import { TableBody, TableHead, TableRow } from './shadcn/table';

const TahunSearchParam = dynamic(
	() => import('@/shared/components/field/tahun').then((mod) => mod.TahunSearchParam),
	{ loading: () => <div className='bg-muted h-9 w-21 rounded-lg' /> }
);

const StatusSearchParam = dynamic(
	() => import('@/shared/components/field/status').then((mod) => mod.StatusSearchParam),
	{ loading: () => <div className='bg-muted h-9 w-21 rounded-lg' /> }
);

const TableSection = ({
	className,
	tableClassName,
	...props
}: React.ComponentProps<'table'> & { tableClassName?: string }) => {
	return (
		<section data-slot='table-section'>
			<div className={cn('table-container p-2', className)} data-slot='table-container'>
				<table className={cn('w-full caption-bottom', tableClassName)} data-slot='table' {...props} />
			</div>
		</section>
	);
};

const TableCell = ({ className, ...props }: React.ComponentProps<'td'>) => {
	return (
		<td
			className={cn('px-2 py-1 align-middle has-[[role=checkbox]]:pr-0', className)}
			data-slot='table-cell'
			{...props}
		/>
	);
};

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

const TableHeaderSticky = ({ className, ...props }: React.ComponentProps<'thead'>) => {
	return (
		<thead
			className={cn('sticky top-13 rounded-xl backdrop-blur [&_tr]:border-b', className)}
			data-slot='table-header'
			{...props}
		/>
	);
};

const TableCellEmpty = ({ children, ...props }: React.ComponentProps<'td'>) => {
	return (
		<TableRow>
			<TableCell align='center' className='text-normal h-full py-4 text-center' {...props}>
				{children ?? 'Tidak ada data'}
			</TableCell>
		</TableRow>
	);
};

type TableMenuItem = {
	key: string;
	href?: string;
	onClick?: () => void;
	title: string;
	icon?: LucideIcon;
};

const TableMenu = ({ items }: { items?: TableMenuItem[] | null }) => {
	if (!items || items.length === 0) return null;
	return (
		<TableCell className='text-center'>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={<Button className='size-7 rounded-full' size='icon-sm' variant='outline' />}
				>
					<MoreVerticalIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent align='start' className='w-fit min-w-40' side='right'>
					{items?.map((item) => (
						<DropdownMenuItem
							className='text-nowrap'
							closeOnClick
							key={item.key}
							onClick={item.onClick}
							render={
								item.href ? (
									<Link
										href={item.href}
										transitionTypes={item.key === 'edit' ? ['nav-forward'] : undefined}
									/>
								) : undefined
							}
						>
							{item.icon && <item.icon className='mr-1 size-4' />}
							{item.title}
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		</TableCell>
	);
};

const PER_PAGES = [5, 10, 25, 50, 100, 500];
type PaginationLinkProps = { isActive?: boolean } & Pick<
	React.ComponentProps<typeof Button>,
	'size'
> &
	React.ComponentProps<typeof Link>;

const PaginationLink = ({ className, isActive, size = 'icon', ...props }: PaginationLinkProps) => {
	return (
		<Button
			className={cn(className)}
			disabled={isActive}
			nativeButton={false}
			render={
				<Link
					aria-current={isActive ? 'page' : undefined}
					data-active={isActive}
					data-slot='pagination-link'
					{...props}
				/>
			}
			size={size}
			variant={isActive ? 'default' : 'outline'}
		/>
	);
};

const getPaginationPages = (currentPage: number, totalPages: number, window = 1) => {
	const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [];

	const start = Math.max(2, currentPage - window);
	const end = Math.min(totalPages - 1, currentPage + window);

	pages.push(1);

	if (start > 2) {
		if (start === 3) {
			pages.push(2);
		} else {
			pages.push('ellipsis-left');
		}
	}

	for (let i = start; i <= end; i++) {
		pages.push(i);
	}

	if (end < totalPages - 1) {
		if (end === totalPages - 2) {
			pages.push(totalPages - 1);
		} else {
			pages.push('ellipsis-right');
		}
	}

	if (totalPages > 1) {
		pages.push(totalPages);
	}

	return pages;
};

const TablePagination = (props: PaginationOpt) => {
	const {
		currentPage = 1,
		limit,
		total = 0,
		itemCount,
		totalPages = 1,
		startNumber,
		pathname,
		defaultLimit
	} = props;
	const searchParams = useSearchParams();
	const router = useRouter();

	const getPageLink = (page: number) => {
		const newSearchParams = new URLSearchParams(searchParams);
		if (page === 1) {
			newSearchParams.delete('page');
		} else {
			newSearchParams.set('page', page.toString());
		}
		if (newSearchParams.size > 0) {
			return `${pathname}?${newSearchParams.toString()}`;
		}
		return pathname;
	};
	const pages = getPaginationPages(currentPage, totalPages, 2);

	const handleLimitChange = (limit: string) => {
		const newSearchParams = new URLSearchParams(searchParams);
		newSearchParams.delete('page');
		newSearchParams.set('limit', limit);
		if (limit === defaultLimit.toString()) {
			newSearchParams.delete('limit');
		}
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};
	const listPerPage = new Set<number>([...PER_PAGES, limit]);
	const uniqueListPerPage = Array.from(listPerPage).sort((a, b) => a - b);
	return (
		<>
			<div className='flex items-center gap-2'>
				<div className='whitespace-nowrap'>Tampilkan</div>
				<Select onValueChange={(value) => value && handleLimitChange(value)} value={String(limit)}>
					<SelectTrigger className='h-9! text-xs!'>
						<SelectValue placeholder='Pilih baris' />
					</SelectTrigger>
					<SelectContent className='min-w-(--anchor-width)'>
						<SelectGroup>
							{uniqueListPerPage.map((item) => (
								<SelectItem key={item} value={String(item)}>
									{item}
								</SelectItem>
							))}
						</SelectGroup>
					</SelectContent>
				</Select>
			</div>
			<Pagination className='mx-0 w-fit'>
				<PaginationContent>
					{currentPage > 1 && (
						<PaginationItem>
							<PaginationLink
								aria-label='Halaman sebelumnya'
								href={getPageLink(currentPage - 1)}
								isActive={currentPage === 1}
								size='icon-sm'
							>
								<ChevronLeftIcon />
							</PaginationLink>
						</PaginationItem>
					)}
					{pages.map((page) => {
						return (
							<PaginationItem key={`${page}`}>
								{typeof page === 'string' ? (
									<PaginationEllipsis />
								) : (
									<PaginationLink href={getPageLink(page)} isActive={page === currentPage} size='icon-sm'>
										{page}
									</PaginationLink>
								)}
							</PaginationItem>
						);
					})}
					{currentPage < totalPages && (
						<PaginationItem>
							<PaginationLink
								aria-label='Halaman berikutnya'
								href={getPageLink(currentPage + 1)}
								isActive={currentPage === totalPages}
								size='icon-sm'
							>
								<ChevronRightIcon />
							</PaginationLink>
						</PaginationItem>
					)}
				</PaginationContent>
			</Pagination>
			<div>
				{itemCount > 0 && (
					<span>
						{startNumber} - {startNumber + itemCount - 1} dari {total} Data
					</span>
				)}
			</div>
		</>
	);
};

const TablePaginationSection = (props: PaginationOpt & React.ComponentProps<'section'>) => {
	const { className, ...rest } = props;
	return (
		<section
			className={cn(
				'sticky bottom-0 left-0 flex w-full flex-col-reverse items-center justify-between gap-3 text-xs backdrop-blur-xs sm:flex-row',
				className
			)}
		>
			<TablePagination {...rest} />
		</section>
	);
};

type CreateButtonProps = Omit<React.ComponentProps<typeof Button>, 'children'> & {
	href?: string;
	children?: React.ReactNode;
};

const CreateButton = ({ href, onClick, children, ...props }: CreateButtonProps) => {
	return (
		<Button
			nativeButton={!href}
			onClick={!href ? onClick : undefined}
			render={href ? <Link href={href} transitionTypes={['nav-forward']} /> : undefined}
			{...props}
		>
			<PlusCircleIcon />
			{children ?? 'Tambah'}
		</Button>
	);
};

type SearchInputProps = {
	pathname?: string;
	isLoading?: boolean;
	name?: string;
	removeSearchParams?: string[];
	placeholder?: string;
	debounced?: number;
};

const TableSearch = ({
	pathname,
	isLoading = false,
	name = 'search',
	placeholder = 'Cari...',
	removeSearchParams: removes = [],
	debounced = 1000
}: SearchInputProps) => {
	const [value, setValue] = useState('');
	const searchParams = useSearchParams();
	const router = useRouter();
	const search = searchParams.get(name);
	const removeSearchParams = Array.from(new Set(['page', 'sort', ...removes]));

	const debounceSearch = useMemo(
		() =>
			debounce((val: string, path: string, paramsStr: string, remove: string[]) => {
				const newSearchParams = new URLSearchParams(paramsStr);
				remove.forEach((item) => newSearchParams.delete(item));
				if (val) {
					newSearchParams.set(name, val);
				} else {
					newSearchParams.delete(name);
				}
				router.push(`${path}?${newSearchParams.toString()}`);
			}, debounced),
		[name, router, debounced]
	);

	const handleSearchChange = (val?: string) => {
		const newValue = val || '';
		setValue(newValue);
		if (!pathname) return;
		debounceSearch(newValue, pathname, searchParams.toString(), removeSearchParams);
	};

	const handleClear = () => {
		setValue('');
		debounceSearch.cancel();
		if (!pathname) return;
		const newSearchParams = new URLSearchParams(searchParams.toString());
		removeSearchParams.forEach((item) => newSearchParams.delete(item));
		newSearchParams.delete(name);
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};

	const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault();
		debounceSearch.cancel();
		if (!pathname) return;
		const newSearchParams = new URLSearchParams(searchParams.toString());
		removeSearchParams.forEach((item) => newSearchParams.delete(item));
		if (value) {
			newSearchParams.set(name, value);
		} else {
			newSearchParams.delete(name);
		}
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};

	useEffect(() => {
		setValue(search ?? '');
	}, [search]);

	useEffect(() => {
		return () => {
			debounceSearch.cancel();
		};
	}, [debounceSearch]);

	return (
		<form className='w-full' onSubmit={handleSubmit}>
			<InputGroup>
				<InputGroupInput
					autoComplete='on'
					className='w-full'
					name='search'
					onChange={(e) => handleSearchChange(e?.target.value)}
					placeholder={placeholder}
					type='search'
					value={value}
				/>
				<InputGroupAddon align='inline-end'>
					{isLoading && <Spinner className='size-4' />}
					{value && !isLoading && (
						<InputGroupButton
							aria-label='Hapus pencarian'
							className='rounded-full'
							onClick={handleClear}
							size='icon-xs'
							variant='outline'
						>
							<XIcon />
						</InputGroupButton>
					)}
					<InputGroupButton aria-label='Cari' size={'icon-xs'} type='submit' variant='secondary'>
						<SearchIcon />
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		</form>
	);
};

type StringKey<T extends Record<string, unknown>> = {
	[K in keyof T]: T[K] extends string ? K : never;
}[keyof T];

type TableBodyDataProps<T extends Record<string, unknown>, U extends Record<string, unknown>> = {
	data: T[];
	startNumber?: number;
	maxNumber?: number;
	children: (item: T, i: number) => React.ReactNode;
	menuArgs?: U;
	getMenu?: (params: U & T & { _index?: number }) => TableMenuItem[] | null | undefined;
	rowKey?: StringKey<T>;
	totalColumns?: number;
	emptyText?: string;
	showNumber?: boolean;
	isLoading?: boolean;
	skeletonRows?: number;
};

const TableBodySkeleton = ({
	rows = 5,
	totalColumns = 99,
	showNumber = true
}: {
	rows?: number;
	totalColumns?: number;
	showNumber?: boolean;
}) => {
	const hasExplicitColumns = totalColumns > 0 && totalColumns !== 99;
	return Array.from({ length: rows }).map((_, rowIndex) => (
		<TableRow key={`skeleton-row-${rowIndex}`}>
			{hasExplicitColumns ? (
				Array.from({ length: totalColumns }).map((__, colIndex) => (
					<TableCell
						className={cn(showNumber && colIndex === 0 && 'w-12 text-end')}
						key={`skeleton-cell-${rowIndex}-${colIndex}`}
					>
						<Skeleton className='h-5 w-full' />
					</TableCell>
				))
			) : (
				<TableCell colSpan={totalColumns}>
					<Skeleton className='h-5 w-full' />
				</TableCell>
			)}
		</TableRow>
	));
};

const TableBodyData = <T extends Record<string, unknown>, U extends Record<string, unknown>>(
	props: TableBodyDataProps<T, U>
) => {
	const {
		data,
		startNumber = 1,
		maxNumber = 1,
		children,
		getMenu,
		menuArgs = {} as U,
		rowKey = 'id',
		totalColumns = 99,
		emptyText,
		showNumber = true,
		isLoading = false,
		skeletonRows = 5
	} = props;
	return (
		<TableBody>
			{isLoading ? (
				<TableBodySkeleton rows={skeletonRows} showNumber={showNumber} totalColumns={totalColumns} />
			) : data?.length === 0 || !data ? (
				<TableCellEmpty colSpan={totalColumns}>{emptyText}</TableCellEmpty>
			) : (
				data?.map((item, i) => (
					<TableRow key={(item[rowKey] as string) ?? i}>
						{showNumber && (
							<TableCell className='text-end font-mono'>
								{(i + startNumber)?.toString()?.padStart(maxNumber, '0')}.
							</TableCell>
						)}
						{children(item, i)}
						{getMenu && <TableMenu items={getMenu({ ...item, _index: i, ...menuArgs })} />}
					</TableRow>
				))
			)}
		</TableBody>
	);
};

type TableActionSectionProps<
	MultiTahun extends boolean = false,
	MultiStatus extends boolean = false
> = React.ComponentProps<'section'> & {
	pathname?: string;
	createHref?: string;
	isFetching?: boolean;
	isRefetching?: boolean;
	showCreateButton?: boolean;
	search?: boolean | SearchInputProps;
	status?: {
		multiple?: MultiStatus;
		items?: number[];
		name?: string;
		clearParams?: string[];
		defaultValue?: number;
		required?: boolean;
	};
	tahun?: {
		multiple?: MultiTahun;
		items?: number[];
		name?: string;
		clearParams?: string[];
		defaultValue?: number;
		required?: boolean;
	};
	onRefetch?: () => void;
	extraActions?: React.ReactNode;
};

export const TableActionSection = <
	MultiTahun extends boolean = false,
	MultiStatus extends boolean = false
>(
	props: TableActionSectionProps<MultiTahun, MultiStatus>
) => {
	const {
		pathname,
		status,
		createHref,
		isFetching,
		isRefetching,
		className,
		showCreateButton = true,
		search = true,
		children,
		tahun,
		onRefetch,
		extraActions,
		...rest
	} = props;
	const currPath = usePathname();
	const isLoadingAction = isRefetching ?? isFetching;
	return (
		<section className={cn('table-actions-section', className)} {...rest}>
			<div className='table-actions-wrapper'>
				{search ? (
					<TableSearch
						isLoading={isLoadingAction}
						{...(typeof search === 'boolean' ? {} : search)}
						pathname={pathname || currPath}
					/>
				) : (
					<div className='w-full' />
				)}
				<div className='table-actions'>
					{children}
					{tahun && (
						<TahunSearchParam
							clearParams={tahun.clearParams || ['page']}
							defaultValue={tahun.defaultValue}
							items={tahun.items}
							multiple={tahun.multiple}
							name={tahun.name}
							required={tahun.required}
						/>
					)}
					{status && (
						<StatusSearchParam
							clearParams={status.clearParams || ['page']}
							defaultValue={status.defaultValue}
							items={status.items || STATUS_VALUES}
							multiple={status.multiple}
							name={status.name}
							required={status.required}
						/>
					)}
					{extraActions}
					{showCreateButton && (
						<CreateButton
							disabled={isLoadingAction}
							href={createHref || `${pathname || currPath}/create`}
						/>
					)}
					{typeof onRefetch === 'function' && (
						<Button
							disabled={isLoadingAction}
							onClick={() => onRefetch()}
							size='icon'
							title='Refresh Data'
							variant='outline'
						>
							<RefreshCw className={cn('size-4', isLoadingAction && 'animate-spin')} />
						</Button>
					)}
				</div>
			</div>
		</section>
	);
};

export {
	CreateButton,
	TableBody,
	TableBodyData,
	TableCell,
	TableCellEmpty,
	TableHead,
	TableHeaderSticky,
	TableHeadSort,
	TableMenu,
	type TableMenuItem,
	TablePagination,
	TablePaginationSection,
	TableRow,
	TableSearch,
	TableSection
};
