'use client';

import { BadgeCheck, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { signOut, stopImpersonating } from '@/features/sistem/auth/service';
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
import { APP_LOGO_URL } from '@/shared/config/app-config';
export const UserDropdown = () => {
	const { session, user, refetch } = useSessionContext();
	const router = useRouter();
	const handleSignOut = async () => {
		try {
			await signOut();
		} catch {
			toast.error('Gagal keluar dari server, mengarahkan ke halaman awal...');
		} finally {
			await refetch().catch(() => {});
			router.replace('/');
		}
	};
	const handleStopImpersonating = async () => {
		try {
			await stopImpersonating();
			await refetch();
		} catch {
			toast.error('Gagal menghentikan sesi impersonate');
		}
	};
	const canStopImpersonating = !!session?.impersonatedBy;
	return (
		<DropdownMenu modal>
			<DropdownMenuTrigger className='overflow-hidden rounded-full'>
				<Avatar className='after:border-none'>
					{!!user && (
						<AvatarImage
							alt={user.name}
							className='mx-auto aspect-auto w-auto'
							placeholderSrc={APP_LOGO_URL}
							src={user.image}
						/>
					)}
					<AvatarFallback>{user?.name?.slice(0, 2).toUpperCase() || '??'}</AvatarFallback>
				</Avatar>
			</DropdownMenuTrigger>
			<DropdownMenuContent align='end' className='min-w-48 p-4' side='bottom' sideOffset={4}>
				{!!user && (
					<DropdownMenuGroup>
						<DropdownMenuLabel className='p-0'>
							<div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
								<Avatar className='size-8 items-center justify-center after:border-none'>
									<AvatarImage
										alt={user.name}
										className='aspect-auto h-full w-auto'
										placeholderSrc={APP_LOGO_URL}
										src={user.image}
									/>
									<AvatarFallback>{user.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
								</Avatar>
								<div className='grid grow text-left text-sm leading-tight'>
									<span className='truncate font-medium'>{user.name}</span>
									<span className='truncate text-xs'>{user.email}</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />

						<DropdownMenuItem render={<Link href='/profile' prefetch={false} scroll={true} />}>
							<BadgeCheck />
							Profile
						</DropdownMenuItem>
					</DropdownMenuGroup>
				)}
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={canStopImpersonating ? handleStopImpersonating : handleSignOut}>
					<LogOut />
					{canStopImpersonating ? 'Keluar Dari User' : 'Keluar'}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
