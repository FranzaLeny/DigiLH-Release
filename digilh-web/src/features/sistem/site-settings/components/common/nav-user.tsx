'use client';

import { BadgeCheck, ChevronsUpDown } from 'lucide-react';

import type { AuthUser } from '@/features/sistem/auth/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar-next';
import { Link } from '@/shared/components/ui/link';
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
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar
} from '@/shared/components/ui/shadcn/sidebar';
import { APP_LOGO_URL } from '@/shared/config/app-config';

export const NavUser = ({ user }: { user: AuthUser }) => {
	const { isMobile } = useSidebar();

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground overflow-hidden group-data-[collapsible=icon]:w-auto!'
								size='lg'
							/>
						}
					>
						<Avatar className='size-8 justify-center rounded-none after:border-none'>
							<AvatarImage
								alt={user.name}
								className='aspect-auto w-auto object-center'
								placeholderSrc={APP_LOGO_URL}
								src={user.image}
							/>
							<AvatarFallback className='rounded-lg'>
								{user.name?.slice(0, 2).toUpperCase()}
							</AvatarFallback>
						</Avatar>
						<div className='grid grow text-left text-sm leading-tight group-data-[collapsible=icon]:hidden'>
							<span className='truncate font-medium'>{user.name}</span>
							<span className='truncate text-xs'>{user.email}</span>
						</div>
						<ChevronsUpDown className='ml-auto size-4 group-data-[collapsible=icon]:hidden' />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						align='end'
						className='min-w-56 rounded-lg p-4'
						side={isMobile ? 'bottom' : 'right'}
						sideOffset={4}
					>
						<DropdownMenuGroup>
							<DropdownMenuLabel className='p-0'>
								<div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
									<Avatar className='size-8 justify-center rounded-none after:border-none'>
										<AvatarImage
											alt={user.name}
											className='mx-auto aspect-auto h-full w-auto'
											placeholderSrc={APP_LOGO_URL}
											src={user.image}
										/>
										<AvatarFallback className='rounded-full'>
											{user.name?.slice(0, 2).toUpperCase()}
										</AvatarFallback>
									</Avatar>
									<div className='grid grow text-left text-sm leading-tight'>
										<span className='truncate font-medium'>{user.name}</span>
										<span className='truncate text-xs'>{user.email}</span>
									</div>
								</div>
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem render={<Link href='/profile' prefetch={false} scroll={true} />}>
								<BadgeCheck />
								Profile
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
};
