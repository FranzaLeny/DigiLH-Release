'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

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

type TabsListProps = TabsPrimitive.List.Props & {
	layout?: 'scroll' | 'wrap';
	showScrollButtons?: boolean;
	listClassName?: string;
};

const TabsList = ({
	className,
	listClassName,
	layout = 'scroll',
	showScrollButtons = true,
	children,
	...props
}: TabsListProps) => {
	const listRef = useRef<HTMLDivElement | null>(null);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(false);

	const updateScrollState = useCallback(() => {
		const el = listRef.current;
		if (!el || layout !== 'scroll') {
			setCanScrollLeft(false);
			setCanScrollRight(false);
			return;
		}
		const maxScroll = el.scrollWidth - el.clientWidth;
		setCanScrollLeft(el.scrollLeft > 4);
		setCanScrollRight(maxScroll - el.scrollLeft > 4);
	}, [layout]);

	const scrollActiveIntoView = useCallback(() => {
		const el = listRef.current;
		if (!el || layout !== 'scroll' || el.scrollWidth <= el.clientWidth + 2) return;
		const activeTab = el.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-active]');
		activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
	}, [layout]);

	useEffect(() => {
		const el = listRef.current;
		if (!el || layout !== 'scroll') return;

		updateScrollState();
		scrollActiveIntoView();

		const resizeObserver = new ResizeObserver(() => {
			updateScrollState();
		});
		resizeObserver.observe(el);

		const mutationObserver = new MutationObserver(() => {
			updateScrollState();
			scrollActiveIntoView();
		});
		mutationObserver.observe(el, {
			attributes: true,
			attributeFilter: ['data-active'],
			childList: true,
			subtree: true
		});

		el.addEventListener('scroll', updateScrollState, { passive: true });
		return () => {
			resizeObserver.disconnect();
			mutationObserver.disconnect();
			el.removeEventListener('scroll', updateScrollState);
		};
	}, [layout, updateScrollState, scrollActiveIntoView]);

	const handleScrollBy = (direction: 'left' | 'right') => {
		const el = listRef.current;
		if (!el) return;
		const amount = Math.max(160, Math.round(el.clientWidth * 0.6));
		el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
	};

	if (layout === 'wrap') {
		return (
			<TabsPrimitive.List
				className={cn(
					'bg-card flex flex-wrap items-center gap-1 rounded-lg border p-1 shadow-sm',
					className,
					listClassName
				)}
				data-slot='tabs-list'
				{...props}
			>
				{children}
			</TabsPrimitive.List>
		);
	}

	return (
		<div
			className={cn(
				'bg-card relative mx-auto flex w-fit max-w-full items-center overflow-hidden rounded-lg border p-1 shadow-sm',
				className
			)}
			data-slot='tabs-list-wrapper'
		>
			{canScrollLeft && (
				<div
					aria-hidden='true'
					className='from-card via-card/85 pointer-events-none absolute inset-y-0 left-0 z-10 flex w-10 items-center bg-linear-to-r to-transparent pl-1'
				>
					{showScrollButtons && (
						<button
							aria-label='Geser tab ke kiri'
							className='bg-card/90 text-foreground hover:bg-accent pointer-events-auto inline-flex size-7 items-center justify-center rounded-md border shadow-xs'
							onClick={() => handleScrollBy('left')}
							tabIndex={-1}
							type='button'
						>
							<ChevronLeftIcon className='size-4' />
						</button>
					)}
				</div>
			)}

			<TabsPrimitive.List
				className={cn(
					'no-scrollbar flex w-full items-center gap-1 overflow-x-auto scroll-smooth',
					listClassName
				)}
				data-slot='tabs-list'
				ref={listRef}
				{...props}
			>
				{children}
			</TabsPrimitive.List>

			{canScrollRight && (
				<div
					aria-hidden='true'
					className='from-card via-card/85 pointer-events-none absolute inset-y-0 right-0 z-10 flex w-10 items-center justify-end bg-linear-to-l to-transparent pr-1'
				>
					{showScrollButtons && (
						<button
							aria-label='Geser tab ke kanan'
							className='bg-card/90 text-foreground hover:bg-accent pointer-events-auto inline-flex size-7 items-center justify-center rounded-md border shadow-xs'
							onClick={() => handleScrollBy('right')}
							tabIndex={-1}
							type='button'
						>
							<ChevronRightIcon className='size-4' />
						</button>
					)}
				</div>
			)}
		</div>
	);
};

const TabsTrigger = ({ className, ...props }: TabsPrimitive.Tab.Props) => {
	return (
		<TabsPrimitive.Tab
			className={cn(
				'text-muted-foreground hover:bg-accent hover:text-accent-foreground inline-flex min-h-8 min-w-fit flex-1 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
				'focus-visible:border-ring focus-visible:outline-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-1',
				'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
				'data-active:bg-primary data-active:text-primary-foreground data-active:shadow-xs',
				"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
