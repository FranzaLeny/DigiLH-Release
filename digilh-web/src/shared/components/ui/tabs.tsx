'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { cn } from '@/shared/utils/css';

const Tabs = ({ className, ...props }: Omit<TabsPrimitive.Root.Props, 'orientation'>) => {
	return (
		<TabsPrimitive.Root
			className={cn('flex flex-col gap-2', className)}
			data-orientation='horizontal'
			data-slot='tabs'
			{...props}
		/>
	);
};

const TabsList = ({ className, ...props }: TabsPrimitive.List.Props) => {
	return (
		<TabsPrimitive.List
			className={cn(
				'bg-card flex h-fit flex-wrap items-center justify-center gap-2 rounded-lg p-2 shadow',
				className
			)}
			data-slot='tabs-list'
			{...props}
		/>
	);
};

const TabsTrigger = ({ className, ...props }: TabsPrimitive.Tab.Props) => {
	return (
		<TabsPrimitive.Tab
			className={cn(
				'relative inline-flex h-[calc(100%-1px)] min-w-fit flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-1 text-sm font-medium whitespace-nowrap transition-all not-sm:min-w-[calc(100%/3-(--spacing(2)))] not-sm:px-2',

				'focus-visible:border-ring focus-visible:outline-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-1',

				'disabled:pointer-events-none disabled:opacity-50',

				'aria-disabled:pointer-events-none aria-disabled:opacity-50',

				'data-active:border-primary data-active:border data-active:shadow-sm',
				'bg-popover text-popover-foreground',
				'hover:bg-primary hover:text-primary-foreground',

				'dark:text-foreground dark:data-active:border-primary dark:data-active:bg-card',

				'after:bg-foreground after:absolute after:inset-x-0 after:-bottom-1.25 after:h-0.5 after:opacity-0 after:transition-opacity',

				className
			)}
			data-slot='tabs-trigger'
			{...props}
		/>
	);
};

const TabsContent = ({ className, ...props }: TabsPrimitive.Panel.Props) => {
	return (
		<TabsPrimitive.Panel
			className={cn('flex-1 text-sm outline-none', className)}
			data-slot='tabs-content'
			{...props}
		/>
	);
};

export { Tabs, TabsContent, TabsList, TabsTrigger };
