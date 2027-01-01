import { cn } from '@/shared/utils/css';
import { Skeleton } from '../shadcn/skeleton';
import { TableRow } from '../shadcn/table';
import { TableCell } from './table-primitives';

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

export { TableBodySkeleton };
