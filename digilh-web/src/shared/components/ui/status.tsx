'use client';

import { cva, type VariantProps } from 'class-variance-authority';

import { Badge } from '@/shared/components/ui/shadcn/badge';
import { STATUS, STATUS_LABEL } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';

const colorVariants = cva('', {
	variants: {
		variant: {
			success: 'border-green-500 shadow shadow-green-500/50',
			warning: 'border-yellow-500 shadow shadow-yellow-500/50',
			secondary: 'border-sky-500 shadow shadow-sky-500/50',
			default: 'border-slate-500 shadow shadow-slate-500/50',
			destructive: 'border-red-500 shadow shadow-red-500/50'
		}
	}
});

type BadgeProps = Omit<React.ComponentProps<typeof Badge>, 'variant'> & {
	variant?: VariantProps<typeof colorVariants>['variant'];
};

export const STATUS_COLOR: Record<number, BadgeProps['variant']> = {
	[STATUS.ACTIVE]: 'success',
	[STATUS.DELETED]: 'destructive',
	[STATUS.INACTIVE]: 'warning',
	[STATUS.PENDING]: 'warning',
	[STATUS.REGISTERED]: 'success',
	[STATUS.ARCHIVED]: 'secondary',
	[STATUS.LOCKED]: 'default',
	[STATUS.DRAFT]: 'secondary',
	[STATUS.PUBLISHED]: 'success'
};

type StatusBadgeProps = { status: number | null; label?: string } & Omit<
	BadgeProps,
	'variant' | 'children'
>;

export const StatusBadge = ({ status, label, className, ...props }: StatusBadgeProps) => {
	const variant = typeof status === 'number' ? (STATUS_COLOR[status] ?? 'default') : 'default';
	return typeof status === 'number' ? (
		<Badge
			className={cn(colorVariants({ variant }), className)}
			data-slot='badge'
			data-variant={variant}
			variant={'outline'}
			{...props}
		>
			{label ? (
				<span>
					{label} - {STATUS_LABEL[status]}
				</span>
			) : (
				STATUS_LABEL[status]
			)}
		</Badge>
	) : (
		'-'
	);
};
