'use client';

import { Select as SelectPrimitive } from '@base-ui/react/select';
import { ChevronDownIcon, Loader2Icon } from 'lucide-react';

import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectScrollDownButton,
	SelectScrollUpButton,
	SelectSeparator,
	SelectValue
} from '@/shared/components/ui/shadcn/select';
import { cn } from '@/shared/utils/css';

type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
	size?: 'sm' | 'default';
	isLoading?: boolean;
};

const SelectTrigger = ({
	className,
	size = 'default',
	children,
	isLoading,
	disabled,
	...props
}: SelectTriggerProps) => {
	return (
		<SelectPrimitive.Trigger
			className={cn(
				"border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 flex w-fit items-center justify-between gap-1.5 rounded-md border bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className
			)}
			data-size={size}
			data-slot='select-trigger'
			disabled={disabled || isLoading}
			{...props}
		>
			{children}
			<SelectPrimitive.Icon
				render={
					isLoading ? (
						<Loader2Icon className='text-muted-foreground pointer-events-none size-4 animate-spin' />
					) : (
						<ChevronDownIcon className='text-muted-foreground pointer-events-none size-4' />
					)
				}
			/>
		</SelectPrimitive.Trigger>
	);
};

export {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectScrollDownButton,
	SelectScrollUpButton,
	SelectSeparator,
	SelectTrigger,
	SelectValue
};
