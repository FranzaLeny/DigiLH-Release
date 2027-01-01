'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem
} from '@/shared/components/ui/shadcn/pagination';
import type { PaginationOpt } from '@/shared/hooks/use-pagination-query';
import { cn } from '@/shared/utils/css';
import { Link } from '../link';
import { Button } from '../shadcn/button';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '../shadcn/select';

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

export { TablePagination, TablePaginationSection };
