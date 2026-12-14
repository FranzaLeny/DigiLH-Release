'use client';

import { RefreshCw } from 'lucide-react';

import { StatusSearchParam } from '@/shared/components/field/status';
import { Loading } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { TablePagination, TableSearch } from '@/shared/components/ui/table-data';
import { usePaginationQuery } from '@/shared/hooks/use-pagination-query';
import { cn } from '@/shared/utils/css';
import { API_PATH, LAPOR_PATHNAME, QUERY_KEYS, STATUS_PENGADUAN } from '../../constants';
import type { PengaduanListItem } from '../../types';
import { PengaduanCard } from '../common/pengaduan-card';

const PARAMS = { limit: 9 };

export const PengaduanListCardPage = () => {
	const { data, meta, isLoading, isRefetching, refetch } = usePaginationQuery<PengaduanListItem>({
		endpoint: API_PATH,
		queryKey: QUERY_KEYS.list(),
		params: PARAMS,
		pathname: '/lapor'
	});

	return (
		<div className='flex flex-col gap-6'>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
				<div className='flex grow items-center gap-2'>
					<TableSearch isLoading={isRefetching} pathname={LAPOR_PATHNAME} />
					<StatusSearchParam clearParams={['page']} items={STATUS_PENGADUAN} />
					<Button
						disabled={isRefetching}
						onClick={() => refetch()}
						size='icon'
						title='Refresh Data'
						variant='outline'
					>
						<RefreshCw className={cn('size-4', isRefetching && 'animate-spin')} />
					</Button>
				</div>
			</div>

			<div className='relative min-h-75'>
				{isRefetching && <Loading className='bg-background/50 absolute inset-0 z-20' />}

				{isLoading ? (
					<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						{Array.from({ length: PARAMS.limit }).map((_, i) => (
							<Skeleton className='h-44 w-full rounded-xl' key={`card-skeleton-${i}`} />
						))}
					</div>
				) : data.length === 0 ? (
					<div className='flex h-40 items-center justify-center rounded-lg border border-dashed'>
						<p className='text-muted-foreground'>Belum ada pengaduan yang ditemukan</p>
					</div>
				) : (
					<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						{data?.map((item) => (
							<PengaduanCard data={item} key={item.id} />
						))}
					</div>
				)}
			</div>

			<TablePagination {...meta} />
		</div>
	);
};
