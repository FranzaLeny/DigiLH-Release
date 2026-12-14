type ProgressBarVisualProps = {
	value?: number | string | null;
	statusColor?: string;
	className?: string;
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

	const getBarColor = (color: string) => {
		switch (color) {
			case 'blue':
				return 'bg-blue-600';
			case 'amber':
				return 'bg-amber-500';
			case 'rose':
				return 'bg-rose-500';
			default:
				return 'bg-emerald-600';
		}
	};

	return (
		<div
			aria-label={`Progress ${percentage}%`}
			aria-valuemax={100}
			aria-valuemin={0}
			aria-valuenow={percentage}
			className={`bg-muted h-1.5 w-full overflow-hidden rounded-full ${className}`}
			role='progressbar'
		>
			<div
				className={`h-full rounded-full transition-all duration-500 ${getBarColor(statusColor)}`}
				style={{ width: `${percentage}%` }}
			/>
		</div>
	);
};
