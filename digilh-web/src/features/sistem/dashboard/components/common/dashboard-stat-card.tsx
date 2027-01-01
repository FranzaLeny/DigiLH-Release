import type { LucideIcon } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { Skeleton } from '@/shared/components/ui/shadcn/skeleton';
import { cn } from '@/shared/utils/css';

type DashboardStatTone = 'emerald' | 'rose' | 'blue';

type DashboardStatCardProps = {
	title: string;
	icon: LucideIcon;
	value: string;
	description: string;
	isLoading?: boolean;
	tone: DashboardStatTone;
};

const TONE_STYLES: Record<
	DashboardStatTone,
	{ card: string; title: string; icon: string; skeleton: string; value: string; description: string }
> = {
	emerald: {
		card: 'from-emerald-500/10 to-teal-500/10 dark:from-emerald-500/20 dark:to-teal-500/20',
		title: 'text-emerald-800 dark:text-emerald-300',
		icon: 'text-emerald-600 dark:text-emerald-400',
		skeleton: 'bg-emerald-200/50',
		value: 'text-emerald-950 dark:text-emerald-50',
		description: 'text-emerald-700 dark:text-emerald-400'
	},
	rose: {
		card: 'from-rose-500/10 to-red-500/10 dark:from-rose-500/20 dark:to-red-500/20',
		title: 'text-rose-800 dark:text-rose-300',
		icon: 'text-rose-600 dark:text-rose-400',
		skeleton: 'bg-rose-200/50',
		value: 'text-rose-950 dark:text-rose-50',
		description: 'text-rose-700 dark:text-rose-400'
	},
	blue: {
		card: 'from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20',
		title: 'text-blue-800 dark:text-blue-300',
		icon: 'text-blue-600 dark:text-blue-400',
		skeleton: 'bg-blue-200/50',
		value: 'text-blue-950 dark:text-blue-50',
		description: 'text-blue-700 dark:text-blue-400'
	}
};

export const DashboardStatCard = ({
	title,
	icon: Icon,
	value,
	description,
	isLoading,
	tone
}: DashboardStatCardProps) => {
	const style = TONE_STYLES[tone];

	return (
		<Card
			className={cn(
				'border-none bg-linear-to-br shadow-sm transition-all duration-200 hover:scale-[1.02]',
				style.card
			)}
		>
			<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
				<CardTitle className={cn('text-sm font-bold', style.title)}>{title}</CardTitle>
				<Icon className={cn('h-5 w-5', style.icon)} />
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<Skeleton className={cn('h-8 w-20', style.skeleton)} />
				) : (
					<div className={cn('text-3xl font-bold', style.value)}>{value}</div>
				)}
				<p className={cn('mt-1 text-xs', style.description)}>{description}</p>
			</CardContent>
		</Card>
	);
};
