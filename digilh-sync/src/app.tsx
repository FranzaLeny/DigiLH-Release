import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';

import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/shadcn/toast';
import { MainLayout } from '@/layouts/main-layout';
import { SipdPetaLayout } from '@/layouts/sipd-peta-layout';
import { SipdRiLayout } from '@/layouts/sipd-ri-layout';
import { ApiAuthPage } from '@/pages/api-auth-page';
import { DashboardPage } from '@/pages/dashboard-page';
import { SettingsPage } from '@/pages/settings-page';
import { PenatausahaanPage } from '@/pages/sipd-peta/penatausahaan-page';
import { PerencanaanMasterPage } from '@/pages/sipd-ri/perencanaan-master-page';
import { PerencanaanRkaPage } from '@/pages/sipd-ri/perencanaan-rka-page';
import { SessionContextProvider } from '@/providers/session-context-provider';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: 1,
			staleTime: 1000 * 60 * 2, // 2 mins
			gcTime: 1000 * 60 * 2, // 2 mins
			networkMode: 'always'
		}
	}
});

export const App: React.FC = () => {
	return (
		<QueryClientProvider client={queryClient}>
			<SessionContextProvider>
				<ThemeProvider defaultTheme='system' storageKey='digilh-sync-theme'>
					<Toaster />
					<HashRouter>
						<MainLayout>
							<Routes>
								<Route path='/' element={<DashboardPage />} />
								<Route path='/settings' element={<SettingsPage />} />
								<Route path='/settings/:authType' element={<SettingsPage />} />
								<Route path='/auth/:authType' element={<SettingsPage />} />
								<Route path='/api-auth' element={<ApiAuthPage />} />

								{/* SIPD Perencanaan (RI) Pages */}
								<Route element={<SipdRiLayout />}>
									<Route path='/module/perencanaan-master' element={<PerencanaanMasterPage />} />
									<Route path='/module/perencanaan-rka' element={<PerencanaanRkaPage />} />
								</Route>

								{/* SIPD Keuangan (Peta) Pages */}
								<Route element={<SipdPetaLayout />}>
									<Route path='/module/penatausahaan-peta' element={<PenatausahaanPage />} />
									<Route path='/module/keuangan-peta' element={<PenatausahaanPage />} />
								</Route>
							</Routes>
						</MainLayout>
					</HashRouter>
				</ThemeProvider>
			</SessionContextProvider>
		</QueryClientProvider>
	);
};
