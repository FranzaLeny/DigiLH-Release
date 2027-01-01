import { Progress } from '@/shared/components/ui/shadcn/progress';
import { cn } from '@/shared/utils/css';

type ProgressBarVisualProps = {
	value?: number | string | null;
	statusColor?: string;
	className?: string;
};

const getIndicatorColor = (color: string) => {
	switch (color) {
		case 'blue':
			return '[&_[data-slot=progress-indicator]]:bg-blue-600';
		case 'amber':
			return '[&_[data-slot=progress-indicator]]:bg-amber-500';
		case 'rose':
			return '[&_[data-slot=progress-indicator]]:bg-rose-500';
		default:
			return '[&_[data-slot=progress-indicator]]:bg-emerald-600';
	}
};

export const ProgressBarVisual = ({
	value,
	statusColor = 'emerald',
	className = ''
}: ProgressBarVisualProps) => {
	const numericVal =
		typeof value === 'number'
			? value
			: Number.parseFloat(String(value ?? '0').replace(/[^0-9.-]+/g, '')) || 0;

	const percentage = Math.min(Math.max(numericVal, 0), 100);

	return (
		<Progress
			aria-label={`Progress ${percentage}%`}
			className={cn(
				'gap-0 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:duration-500',
				getIndicatorColor(statusColor),
				className
			)}
			value={percentage}
		/>
	);
};
