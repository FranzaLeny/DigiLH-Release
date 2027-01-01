import { WalletIcon } from 'lucide-react';

import { Progress, ProgressLabel, ProgressValue } from '@/shared/components/ui/shadcn/progress';
import { cn } from '@/shared/utils/css';

type PaguSummaryCardProps = {
	title: string;
	value: string;
	subtitle?: string;
	iconClassName?: string;
};

export const PaguSummaryCard = ({
	title,
	value,
	subtitle,
	iconClassName
}: PaguSummaryCardProps) => {
	return (
		<div className='card space-y-2 p-4'>
			<div className='text-muted-foreground flex items-center justify-between text-xs font-medium uppercase'>
				<span>{title}</span>
				<WalletIcon className={cn('h-4 w-4', iconClassName)} />
			</div>
			<div className='text-card-foreground text-lg font-bold'>{value}</div>
			{subtitle && <div className='text-muted-foreground text-xs'>{subtitle}</div>}
		</div>
	);
};

type PaguProgressVariant = 'emerald' | 'blue';

const PAGU_INDICATOR_VARIANTS: Record<PaguProgressVariant, string> = {
	emerald: '[&_[data-slot=progress-indicator]]:bg-emerald-500',
	blue: '[&_[data-slot=progress-indicator]]:bg-blue-500'
};

type PaguProgressBarProps = { label: string; percentage: number; variant?: PaguProgressVariant };

export const PaguProgressBar = ({
	label,
	percentage,
	variant = 'emerald'
}: PaguProgressBarProps) => {
	const safePercentage = Math.min(Math.max(percentage, 0), 100);

	return (
		<Progress
			className={cn(
				'gap-2 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:duration-500 [&_[data-slot=progress-track]]:h-3',
				PAGU_INDICATOR_VARIANTS[variant]
			)}
			value={safePercentage}
		>
			<ProgressLabel className='text-xs'>{label}</ProgressLabel>
			<ProgressValue className='text-foreground text-xs font-medium'>
				{() => `${safePercentage.toFixed(1)}%`}
			</ProgressValue>
		</Progress>
	);
};
