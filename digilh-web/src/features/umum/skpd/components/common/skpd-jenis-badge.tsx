import { Badge } from '@/shared/components/ui/shadcn/badge';
import { cn } from '@/shared/utils/css';

type SkpdJenisBadgeProps = { isSkpd: number; isSubUnit: number; className?: string };

export const SkpdJenisBadge = ({ isSkpd, isSubUnit, className }: SkpdJenisBadgeProps) => {
	const label = isSkpd === 1 ? 'OPD' : isSubUnit === 1 ? 'Unor' : 'Sub OPD';
	const colorClass =
		isSkpd === 1
			? 'border-blue-500/50 text-blue-600 dark:text-blue-400'
			: isSubUnit === 1
				? 'border-amber-500/50 text-amber-600 dark:text-amber-400'
				: 'border-emerald-500/50 text-emerald-600 dark:text-emerald-400';

	return (
		<Badge
			className={cn('inline h-fit max-h-5 shrink-0 px-1 py-0 text-[10px]', colorClass, className)}
			variant='outline'
		>
			{label}
		</Badge>
	);
};
