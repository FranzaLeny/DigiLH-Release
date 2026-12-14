import { redirect } from 'next/navigation';

import { getServerSession } from '@/features/sistem/auth/actions';
import { ForceChangePasswordModal } from '@/features/sistem/auth/components/common/force-change-password-modal';
import { SearchProvider } from '@/features/sistem/search/providers/search-provider';
import { AppFooter } from '@/features/sistem/site-settings/components/common/app-footer';
import { AppHeader } from '@/features/sistem/site-settings/components/common/app-header';
import { AppSidebar } from '@/features/sistem/site-settings/components/common/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/shared/components/ui/shadcn/sidebar';

export const ProtectedLayoutContainer = async ({ children }: { children: React.ReactNode }) => {
	const session = await getServerSession();
	if (!session?.user) {
		return redirect('/sign-in');
	}
	return (
		<SearchProvider>
			<SidebarProvider className='sticky left-0' defaultOpen={true}>
				<AppSidebar className='[view-transition-name:app-sidebar]' />
				<SidebarInset className='layout-admin-content group'>
					<AppHeader className='[view-transition-name:app-header]' />

					{children}
					<ForceChangePasswordModal />
					<footer className='sticky left-0 flex grow items-end [view-transition-name:app-footer]'>
						<AppFooter />
					</footer>
				</SidebarInset>
			</SidebarProvider>
		</SearchProvider>
	);
};
