import { CalendarIcon, ServerIcon, TerminalIcon } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { SelectField } from '@/components/fields';
import { AuthModalContainer } from '@/components/modules/auth/auth-modal-container';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogViewer } from '@/components/ui/log-viewer';
import { MemoryIndicator } from '@/components/ui/memory-indicator';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Dialog } from '@/components/ui/shadcn/dialog';
import {
	Menubar,
	MenubarContent,
	MenubarItem,
	MenubarMenu,
	MenubarTrigger
} from '@/components/ui/shadcn/menubar';
import { useProcessLog } from '@/hooks/use-process-log';
import { useSession } from '@/hooks/use-session';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
	children: React.ReactNode;
}

// Route groups for active menu highlighting
const sistemRoutes = ['/', '/auth/ri', '/api-auth'];

const sipdRiRoutes = ['/module/perencanaan-master', '/module/perencanaan-rka'];

const sipdPetaRoutes = ['/auth/peta', '/module/penatausahaan-peta', '/module/keuangan-peta'];

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
	const navigate = useNavigate();
	const location = useLocation();
	const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
	const { totalLogs } = useProcessLog();
	const { user, isAuthenticated, activeTahun, setActiveTahun, openAuthModal } = useSession();

	const isActivePath = (path: string) => location.pathname === path;
	const isGroupActive = (paths: string[]) => paths.includes(location.pathname);

	const getTriggerClass = (paths: string[]) =>
		cn(
			'cursor-pointer rounded-md px-3 py-1.5 font-medium transition-colors',
			isGroupActive(paths)
				? 'bg-primary/10 text-primary font-semibold'
				: 'hover:bg-accent hover:text-accent-foreground'
		);

	const getItemClass = (path: string) =>
		cn(
			'flex cursor-pointer items-center justify-between',
			isActivePath(path) &&
				'bg-primary/15 text-primary hover:bg-primary/20 focus:bg-primary/20 focus:text-primary font-semibold'
		);

	const handleTahunChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
		const newYear = parseInt(e.target.value, 10);
		await setActiveTahun(newYear);
	};

	return (
		<div className='bg-background text-foreground flex h-screen flex-col overflow-hidden'>
			{/* Top Header / Menubar */}
			<header className='bg-card/80 z-50 flex items-center justify-between border-b px-4 py-2 shadow-xs backdrop-blur-md'>
				<div className='flex items-center gap-4'>
					<div className='text-primary flex items-center gap-2 text-lg font-bold tracking-tight'>
						<span className='bg-primary h-3 w-3 animate-pulse rounded-full' />
						DigiLH Sync
					</div>

					<Menubar className='border-0 bg-transparent shadow-none'>
						{/* Menu 1: Sistem */}
						<MenubarMenu>
							<MenubarTrigger className={getTriggerClass(sistemRoutes)}>Sistem</MenubarTrigger>
							<MenubarContent>
								<MenubarItem onClick={() => navigate('/')} className={getItemClass('/')}>
									<span>Dashboard Utama</span>
									{isActivePath('/') && <span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />}
								</MenubarItem>
								<MenubarItem onClick={() => navigate('/auth/ri')} className={getItemClass('/auth/ri')}>
									<span>Otentikasi & Konfigurasi</span>
									{isActivePath('/auth/ri') && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
								<MenubarItem onClick={() => navigate('/api-auth')} className={getItemClass('/api-auth')}>
									<span>Otentikasi API Backend</span>
									{isActivePath('/api-auth') && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
							</MenubarContent>
						</MenubarMenu>

						{/* Menu 2: SIPD-RI */}
						<MenubarMenu>
							<MenubarTrigger className={getTriggerClass(sipdRiRoutes)}>
								SIPD-RI (Perencanaan)
							</MenubarTrigger>
							<MenubarContent className='min-w-48'>
								<MenubarItem
									onClick={() => navigate('/module/perencanaan-master')}
									className={getItemClass('/module/perencanaan-master')}
								>
									<span>Data Master</span>
									{isActivePath('/module/perencanaan-master') && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
								<MenubarItem
									onClick={() => navigate('/module/perencanaan-rka')}
									className={getItemClass('/module/perencanaan-rka')}
								>
									<span>Data RKA</span>
									{isActivePath('/module/perencanaan-rka') && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
							</MenubarContent>
						</MenubarMenu>

						{/* Menu 3: SIPD-Peta */}
						<MenubarMenu>
							<MenubarTrigger className={getTriggerClass(sipdPetaRoutes)}>
								SIPD-Peta (Keuangan)
							</MenubarTrigger>
							<MenubarContent className='min-w-52'>
								<MenubarItem
									onClick={() => navigate('/module/penatausahaan-peta')}
									className={getItemClass('/module/penatausahaan-peta')}
								>
									<span className='font-semibold'>Data Penatausahaan</span>
									{(isActivePath('/module/penatausahaan-peta') || isActivePath('/module/keuangan-peta')) && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
								<MenubarItem onClick={() => navigate('/auth/peta')} className={getItemClass('/auth/peta')}>
									<span>Otentikasi Keuangan (Peta)</span>
									{isActivePath('/auth/peta') && (
										<span className='bg-primary ml-2 size-1.5 shrink-0 rounded-full' />
									)}
								</MenubarItem>
							</MenubarContent>
						</MenubarMenu>
					</Menubar>
				</div>

				<div className='flex items-center gap-3'>
					{/* API Backend Session Indicator Badge */}
					<Badge
						variant={isAuthenticated ? 'outline' : 'destructive'}
						onClick={() => (isAuthenticated ? navigate('/api-auth') : openAuthModal('api'))}
						className={cn(
							'flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-xs transition-colors',
							isAuthenticated
								? 'border-blue-500/30 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 dark:text-blue-400'
								: 'hover:bg-destructive/90'
						)}
						title={
							isAuthenticated
								? `API Backend: ${user?.username || user?.name || 'Terhubung'}`
								: 'API Backend: Klik untuk Login'
						}
					>
						<ServerIcon className='size-3.5' />
						<span className='max-w-28 truncate font-medium'>
							{isAuthenticated ? user?.username || 'Terhubung' : 'API Off (Login)'}
						</span>
					</Badge>

					{/* Menubar Year Selector */}
					<div className='flex items-center gap-1.5 text-xs font-semibold'>
						<CalendarIcon className='text-primary size-3.5 shrink-0' />
						<SelectField
							value={activeTahun}
							onValueChange={(val) => {
								if (val)
									handleTahunChange({
										target: { value: String(val) }
									} as React.ChangeEvent<HTMLSelectElement>);
							}}
							options={[
								{ label: '2024', value: 2024 },
								{ label: '2025', value: 2025 },
								{ label: '2026', value: 2026 },
								{ label: '2027', value: 2027 },
								{ label: '2028', value: 2028 }
							]}
							placeholder='Pilih Tahun'
							className='w-28'
						/>
					</div>

					{/* Memory Usage Indicator */}
					<MemoryIndicator />

					{/* Global Process Logs Button */}
					<Button
						variant='outline'
						size='sm'
						onClick={() => setIsLogModalOpen(true)}
						className='flex h-9 cursor-pointer items-center gap-1.5 px-3 text-xs'
					>
						<TerminalIcon className='size-3.5 text-sky-500' />
						<span className='font-medium'>Logs</span>
						{totalLogs > 0 && (
							<span className='ml-0.5 rounded-full bg-sky-600 px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold text-white'>
								{totalLogs}
							</span>
						)}
					</Button>

					<ThemeToggle />
				</div>
			</header>

			{/* Main Content Area */}
			<main className='flex-1 overflow-auto bg-slate-50/50 p-6 dark:bg-zinc-950/50'>{children}</main>

			{/* Global Log Viewer Dialog Modal */}
			<Dialog open={isLogModalOpen} onOpenChange={setIsLogModalOpen}>
				<LogViewer title='GLOBAL PROCESS & SYSTEM LOGS' />
			</Dialog>

			{/* Centralized Auth Modal Switcher Container */}
			<AuthModalContainer />
		</div>
	);
};
