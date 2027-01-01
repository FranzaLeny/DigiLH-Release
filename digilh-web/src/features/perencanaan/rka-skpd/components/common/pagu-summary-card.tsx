import { WalletIcon } from 'lucide-react';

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

type PaguProgressBarProps = { label: string; percentage: number; barClassName: string };

export const PaguProgressBar = ({ label, percentage, barClassName }: PaguProgressBarProps) => {
	return (
		<div className='space-y-2'>
			<div className='flex justify-between text-xs font-medium'>
				<span>{label}</span>
				<span>{percentage.toFixed(1)}%</span>
			</div>
			<div className='bg-muted h-3 w-full overflow-hidden rounded-full'>
				<div
					className={cn('h-full rounded-full transition-all duration-500', barClassName)}
					style={{ width: `${percentage}%` }}
				/>
			</div>
		</div>
	);
};
