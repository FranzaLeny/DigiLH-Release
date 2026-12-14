import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { cn } from '@/shared/utils/css';

type DashboardSkeletonProps = { className?: string };

export const DashboardSkeleton = ({ className }: DashboardSkeletonProps) => {
	return (
		<div className={cn('flex flex-col gap-4 p-2 sm:p-4 md:p-6', className)}>
			{/* Stats Grid */}
			<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
				{Array.from({ length: 4 }).map((_, i) => (
					<div
						className='border-border/60 bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-xs'
						key={`stat-skeleton-${i}`}
					>
						<div className='flex items-center justify-between'>
							<Skeleton className='h-4 w-24' />
							<Skeleton className='size-6 rounded-md' />
						</div>
						<Skeleton className='h-8 w-20' />
						<Skeleton className='h-3 w-32 opacity-70' />
					</div>
				))}
			</div>

			{/* Main Content Area */}
			<div className='grid gap-4 lg:grid-cols-3'>
				<div className='border-border/60 bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-xs lg:col-span-2'>
					<div className='flex items-center justify-between pb-2'>
						<Skeleton className='h-5 w-36' />
						<Skeleton className='h-4 w-20' />
					</div>
					<div className='flex flex-col gap-3 pt-2'>
						{Array.from({ length: 5 }).map((_, i) => (
							<div className='flex items-center gap-3' key={`activity-skeleton-${i}`}>
								<Skeleton className='size-9 shrink-0 rounded-full' />
								<div className='flex grow flex-col gap-1.5'>
									<Skeleton className='h-4 w-4/5' />
									<Skeleton className='h-3 w-2/5' />
								</div>
								<Skeleton className='h-4 w-16' />
							</div>
						))}
					</div>
				</div>

				<div className='border-border/60 bg-card flex flex-col gap-3 rounded-xl border p-4 shadow-xs'>
					<Skeleton className='h-5 w-28' />
					<Skeleton className='h-64 w-full rounded-lg' />
				</div>
			</div>
		</div>
	);
};
