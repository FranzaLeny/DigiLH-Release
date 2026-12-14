'use client';

import { ChevronRight, type LucideIcon } from 'lucide-react';
import { useCallback, useMemo } from 'react';

import { Link } from '@/shared/components/ui/link';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger
} from '@/shared/components/ui/shadcn/collapsible';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubItem,
	useSidebar
} from '@/shared/components/ui/shadcn/sidebar';
import type { NavItem, NavSubItem } from '@/shared/config/navigation-config';
import { cn } from '@/shared/utils/css';

export type MenuActive = { group?: string; index?: number };

export const isNavUrlActive = (pathname: string | null | undefined, url: string) => {
	if (!pathname) return false;
	return pathname === url || pathname.startsWith(`${url}/`);
};

export const getNavGroupKey = (sectionKey: string, title: string) => `${sectionKey}:${title}`;

const iconClassNames = [
	'text-primary',
	'text-chart-2',
	'text-chart-3',
	'text-chart-4',
	'text-chart-5'
];

const borderColorClassNames = [
	'border-primary',
	'border-chart-2',
	'border-chart-3',
	'border-chart-4',
	'border-chart-5'
];
const bgClassNames = [
	'group-data-[collapsible=icon]:data-[active=true]:bg-primary/10',
	'group-data-[collapsible=icon]:data-[active=true]:bg-chart-2/10',
	'group-data-[collapsible=icon]:data-[active=true]:bg-chart-3/10',
	'group-data-[collapsible=icon]:data-[active=true]:bg-chart-4/10',
	'group-data-[collapsible=icon]:data-[active=true]:bg-chart-5/10'
];

type SidebarMenuLinkProps = Omit<React.ComponentProps<typeof SidebarMenuButton>, 'children'> & {
	Icon?: LucideIcon;
	title: string;
	url: string;
	colorIndex?: number;
};

const SidebarMenuLink = (props: SidebarMenuLinkProps) => {
	const { isActive, Icon, url, colorIndex = 0, ...rest } = props;
	return (
		<SidebarMenuButton
			aria-current={isActive ? 'page' : undefined}
			className={cn(
				'group-data-[collapsible=icon]:border',
				borderColorClassNames[colorIndex],
				bgClassNames[colorIndex]
			)}
			data-active={isActive}
			disabled={isActive}
			render={<Link href={url ?? '#'} scroll={true} />}
			tooltip={rest.title}
			{...rest}
		>
			{Icon && (
				<Icon className={cn('group-data-[collapsible=icon]:size-4.5', iconClassNames[colorIndex])} />
			)}
			<span className='line-clamp-1 origin-left truncate transition-all group-data-[collapsible=icon]:scale-0'>
				{props.title}
			</span>
		</SidebarMenuButton>
	);
};

type NavMenuGroupProps = {
	icon?: LucideIcon;
	items: NavSubItem[];
	title: string;
	groupKey: string;
	colorIndex?: number;
	isOpen: boolean;
	onToggle: (groupKey: string, nextOpen: boolean) => void;
	checkActive?: (url: string) => boolean;
};

const NavMenuGroup = (props: NavMenuGroupProps) => {
	const { isMobile, state } = useSidebar();
	const {
		icon: Icon,
		items,
		title,
		groupKey,
		colorIndex = 0,
		isOpen,
		onToggle,
		checkActive
	} = props;
	const isCollapsedIcon = state === 'collapsed' && !isMobile;

	const isGroupActive = useMemo(() => {
		return items.some(({ url }) => checkActive?.(url));
	}, [items, checkActive]);

	if (isCollapsedIcon) {
		return (
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								className={cn(
									'group-data-[collapsible=icon]:border',
									borderColorClassNames[colorIndex],
									bgClassNames[colorIndex]
								)}
								data-active={isGroupActive}
								tooltip={title}
							/>
						}
					>
						{Icon && (
							<Icon className={cn('group-data-[collapsible=icon]:size-4.5', iconClassNames[colorIndex])} />
						)}
						<span className='line-clamp-1 origin-left truncate transition-all group-data-[collapsible=icon]:scale-0'>
							{title}
						</span>
						<ChevronRight className='ml-auto transition-transform group-data-[collapsible=icon]:scale-0' />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						align='start'
						className='w-auto min-w-52 rounded-lg p-1.5'
						side='right'
						sideOffset={8}
					>
						<DropdownMenuGroup>
							<DropdownMenuLabel className='text-foreground text-xs font-semibold'>
								{title}
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							{items.map((subItem) => {
								const active = checkActive?.(subItem.url);
								return (
									<DropdownMenuItem
										className={cn(active && 'bg-sidebar-accent text-sidebar-accent-foreground font-medium')}
										closeOnClick
										key={subItem.url}
										render={<Link href={subItem.url} scroll={true} />}
									>
										{subItem.title}
									</DropdownMenuItem>
								);
							})}
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		);
	}

	return (
		<Collapsible
			className='group/collapsible'
			onOpenChange={(open) => onToggle(groupKey, open)}
			open={isOpen}
			render={<SidebarMenuItem />}
		>
			<CollapsibleTrigger
				className={cn(
					'group-data-[collapsible=icon]:border',
					borderColorClassNames[colorIndex],
					bgClassNames[colorIndex]
				)}
				data-active={isOpen || isGroupActive}
				render={<SidebarMenuButton tooltip={title} />}
			>
				{Icon && (
					<Icon className={cn('group-data-[collapsible=icon]:size-4.5', iconClassNames[colorIndex])} />
				)}
				<span className='line-clamp-1 origin-left truncate transition-all group-data-[collapsible=icon]:scale-0'>
					{title}
				</span>
				{isGroupActive && !isOpen && (
					<span
						aria-hidden='true'
						className='bg-sidebar-primary ml-auto size-1.5 shrink-0 rounded-full group-data-[collapsible=icon]:hidden'
					/>
				)}
				<ChevronRight
					className={cn(
						'transition-transform group-data-[collapsible=icon]:scale-0 group-data-[state=open]/collapsible:rotate-90',
						!(isGroupActive && !isOpen) && 'ml-auto',
						isOpen && 'rotate-90'
					)}
				/>
			</CollapsibleTrigger>
			<CollapsibleContent className='h-0 overflow-hidden transition-[height] duration-200 group-data-[collapsible=icon]:h-0 data-open:h-(--collapsible-panel-height)'>
				<SidebarMenuSub className='mr-0 ml-3 pr-0'>
					{items?.map((subItem) => (
						<SidebarMenuSubItem className='relative mr-1' key={subItem.url} suppressHydrationWarning>
							<SidebarMenuLink
								className='peer z-10'
								isActive={checkActive?.(subItem.url)}
								title={subItem.title}
								url={subItem.url}
							/>

							<div className='peer-hover:bg-sidebar-ring peer-focus-visible:bg-sidebar-accent-foreground peer-data-[active=true]:bg-sidebar-primary absolute top-1/2 -z-1 z-3 -ml-3.5 size-0 -translate-y-1/2 rounded-full bg-transparent transition-all peer-hover:size-2 peer-focus-visible:size-2 peer-data-[active=true]:size-2' />
						</SidebarMenuSubItem>
					))}
				</SidebarMenuSub>
			</CollapsibleContent>
		</Collapsible>
	);
};

export const NavMenu = (props: {
	items: NavItem[];
	label?: string;
	pathName?: string;
	sectionKey: string;
	openGroups: Set<string>;
	onToggleGroup: (groupKey: string, nextOpen: boolean) => void;
}) => {
	const { items, label, pathName, sectionKey, openGroups, onToggleGroup } = props;
	const checkActive = useCallback((url: string) => isNavUrlActive(pathName, url), [pathName]);

	return (
		<SidebarGroup className='gap-0 group-data-[collapsible=icon]:py-0'>
			{label && (
				<SidebarGroupLabel className='group-data-[collapsible=icon]:-z-999'>{label}</SidebarGroupLabel>
			)}
			<SidebarMenu className='group-data-[collapsible=icon]:gap-2'>
				{items.map((item, i) => {
					if ('url' in item) {
						return (
							<SidebarMenuItem key={item.title}>
								<SidebarMenuLink
									colorIndex={i % 5}
									Icon={item.icon}
									isActive={checkActive(item.url)}
									title={item.title}
									url={item.url}
								/>
							</SidebarMenuItem>
						);
					}
					const groupKey = getNavGroupKey(sectionKey, item.title);
					return (
						<NavMenuGroup
							checkActive={checkActive}
							colorIndex={i % 5}
							groupKey={groupKey}
							icon={item.icon}
							isOpen={openGroups.has(groupKey)}
							items={item.subItems}
							key={groupKey}
							onToggle={onToggleGroup}
							title={item.title}
						/>
					);
				})}
			</SidebarMenu>
		</SidebarGroup>
	);
};
