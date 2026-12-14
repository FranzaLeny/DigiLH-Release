import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { cn } from '@/shared/utils/css';

type TablePageSkeletonProps = { rowCount?: number; className?: string };

export const TablePageSkeleton = ({ rowCount = 8, className }: TablePageSkeletonProps) => {
	return (
		<div className={cn('flex flex-col gap-2 p-1 sm:p-2 md:p-4', className)}>
			{/* Action Bar Section */}
			<section className='table-actions-section'>
				<div className='table-actions-wrapper'>
					<div className='flex flex-wrap items-center gap-2'>
						<Skeleton className='h-9 w-60 max-w-full rounded-lg' />
						<Skeleton className='h-9 w-24 rounded-lg' />
						<Skeleton className='h-9 w-28 rounded-lg' />
					</div>
					<div className='flex items-center justify-end gap-2'>
						<Skeleton className='h-9 w-32 rounded-lg' />
					</div>
				</div>
			</section>

			{/* Table Section */}
			<section className='table-container border-border/60 bg-card overflow-hidden rounded-lg border p-2 shadow-xs'>
				{/* Table Header */}
				<div className='bg-muted/40 border-border/40 grid grid-cols-[60px_1fr_180px_140px_80px] items-center gap-4 border-b px-4 py-3'>
					<Skeleton className='h-4 w-6' />
					<Skeleton className='h-4 w-36' />
					<Skeleton className='h-4 w-24' />
					<Skeleton className='h-4 w-20' />
					<Skeleton className='h-4 w-10 justify-self-end' />
				</div>

				{/* Table Rows */}
				<div className='divide-border/30 divide-y'>
					{Array.from({ length: rowCount }).map((_, index) => (
						<div
							className='grid grid-cols-[60px_1fr_180px_140px_80px] items-center gap-4 px-4 py-3.5'
							key={`skeleton-row-${index}`}
						>
							<Skeleton className='h-4 w-5' />
							<div className='flex flex-col gap-1.5'>
								<Skeleton
									className={cn('h-4', index % 3 === 0 ? 'w-4/5' : index % 3 === 1 ? 'w-3/5' : 'w-2/3')}
								/>
								<Skeleton className='h-3 w-1/3 opacity-70' />
							</div>
							<Skeleton className='h-4 w-28' />
							<Skeleton className='h-5 w-20 rounded-full' />
							<Skeleton className='size-7 justify-self-end rounded-md' />
						</div>
					))}
				</div>
			</section>

			{/* Pagination Section */}
			<div className='flex items-center justify-between px-2 pt-2'>
				<Skeleton className='h-4 w-40' />
				<div className='flex items-center gap-1'>
					<Skeleton className='size-8 rounded-md' />
					<Skeleton className='size-8 rounded-md' />
					<Skeleton className='size-8 rounded-md' />
				</div>
			</div>
		</div>
	);
};
