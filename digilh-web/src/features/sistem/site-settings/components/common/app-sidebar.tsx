'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { StatementPermission } from '@/features/sistem/auth/auth-access';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { getPermissions } from '@/features/sistem/auth/service';
import { Link } from '@/shared/components/ui/link';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenuButton,
	SidebarRail
} from '@/shared/components/ui/shadcn/sidebar';
import { APP_CONFIG, APP_VERSION } from '@/shared/config/app-config';
import { MENU_ITEMS, type NavItem } from '@/shared/config/navigation-config';
import { cn } from '@/shared/utils/css';
import { AppLogo } from './app-logo';
import { getNavGroupKey, isNavUrlActive, NavMenu } from './nav-menu';
import { NavUser } from './nav-user';

const iconSpacing =
	'group-data-[collapsible=icon]:px-[calc((var(--sidebar-width-icon)-(9+4)*var(--spacing))/2)]';

export const AppSidebar = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
	const pathname = usePathname();
	const { user } = useSessionContext();

	const filteredItems = useMemo(() => {
		const role = user?.role;
		if (!role) return [];

		// Catatan Kategori D (RBAC Exception): getPermissions dipanggil dinamis di sini
		// karena item.access memetakan seluruh navigasi sistem (MENU_ITEMS) secara dinamis
		// lintas berbagai resource domain, bukan fitur tunggal.
		const checkPermission = (required?: StatementPermission) => {
			if (!required) return true;
			const [resource, actions] = required;
			const userPermissions = getPermissions(resource, role);
			return actions.some((a) => userPermissions.has(a));
		};

		const filterItems = (items: NavItem[]): NavItem[] => {
			return items
				.filter((item) => {
					if (item.isTodo) return false;
					if ('access' in item && item.access) {
						return checkPermission(item.access);
					}
					return true;
				})
				.map((item) => {
					if ('subItems' in item && item.subItems) {
						const subItems = item.subItems.filter(
							(subItem) => !subItem.isTodo && checkPermission(subItem.access)
						);
						if (subItems.length === 0) return null;
						return { ...item, subItems };
					}
					return item;
				})
				.filter(Boolean) as NavItem[];
		};

		return MENU_ITEMS.map((section) => ({ ...section, items: filterItems(section.items) })).filter(
			(section) => section.items.length > 0
		);
	}, [user?.role]);

	const groupIndexMap = useMemo(() => {
		const map = new Map<string, number>();
		let index = 0;
		for (const section of filteredItems) {
			for (const item of section.items) {
				if ('subItems' in item && item.subItems) {
					map.set(getNavGroupKey(section.key, item.title), index);
					index += 1;
				}
			}
		}
		return map;
	}, [filteredItems]);

	const findActiveGroupKey = useCallback(
		(currentPath: string) => {
			for (const section of filteredItems) {
				for (const item of section.items) {
					if ('subItems' in item && item.subItems?.some((sub) => isNavUrlActive(currentPath, sub.url))) {
						return getNavGroupKey(section.key, item.title);
					}
				}
			}
			return null;
		},
		[filteredItems]
	);

	const [openGroups, setOpenGroups] = useState<Set<string>>(() => {
		const initialKey = findActiveGroupKey(pathname);
		return initialKey ? new Set([initialKey]) : new Set();
	});

	// Reset ke group aktif saat rute berubah agar tumpukan group di atas kembali ringkas
	useEffect(() => {
		const activeKey = findActiveGroupKey(pathname);
		setOpenGroups(activeKey ? new Set([activeKey]) : new Set());
	}, [findActiveGroupKey, pathname]);

	const handleToggleGroup = useCallback(
		(groupKey: string, nextOpen: boolean) => {
			setOpenGroups((prev) => {
				const next = new Set(prev);
				if (!nextOpen) {
					next.delete(groupKey);
					return next;
				}
				const clickedIndex = groupIndexMap.get(groupKey) ?? -1;
				for (const existingKey of prev) {
					const existingIndex = groupIndexMap.get(existingKey) ?? -1;
					if (existingIndex > clickedIndex) {
						next.delete(existingKey);
					}
				}
				next.add(groupKey);
				return next;
			});
		},
		[groupIndexMap]
	);

	return (
		<Sidebar className='md:overflow-hidden print:hidden' collapsible='icon' {...props}>
			<SidebarHeader
				className={cn(
					'h-13 overflow-hidden shadow transition-[padding] group-data-[collapsible=icon]:mb-4 data-[state=open]:py-0',
					iconSpacing
				)}
			>
				<SidebarMenuButton
					className='w-full group-data-[collapsible=icon]:w-auto!'
					render={<Link href={'/'} scroll={true} />}
					size='lg'
				>
					<div className='relative mx-auto flex h-auto flex-none items-center justify-center group-data-[collapsible=icon]:w-9'>
						<AppLogo className='h-8 w-5.5 object-cover' />
					</div>
					<div className='line-clamp-1 grid w-full grow origin-left overflow-hidden text-left text-lg leading-tight font-bold whitespace-nowrap transition-transform duration-200 group-data-[collapsible=icon]:w-0'>
						{APP_CONFIG.name}
					</div>
				</SidebarMenuButton>
			</SidebarHeader>
			{user && (
				<>
					<SidebarContent
						className={cn(
							'items-center gap-0 overflow-x-hidden overflow-y-auto transition-[padding] group-data-[collapsible=icon]:gap-2',
							iconSpacing
						)}
					>
						{filteredItems.map(({ label, items, key }) => (
							<NavMenu
								items={items}
								key={key}
								label={label}
								onToggleGroup={handleToggleGroup}
								openGroups={openGroups}
								pathName={pathname}
								sectionKey={key}
							/>
						))}
					</SidebarContent>
					<SidebarFooter className={cn('py-4 shadow transition-[padding]', iconSpacing)}>
						<NavUser user={user} />
						{APP_VERSION && (
							<p className='text-sidebar-foreground/60 mt-1 px-2 text-center font-mono text-[11px] group-data-[collapsible=icon]:hidden'>
								v{APP_VERSION}
							</p>
						)}
					</SidebarFooter>
					<SidebarRail />
				</>
			)}
		</Sidebar>
	);
};
