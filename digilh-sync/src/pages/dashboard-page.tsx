import {
	ActivityIcon,
	ArrowRightIcon,
	BuildingIcon,
	CalendarIcon,
	CheckCircle2Icon,
	DatabaseIcon,
	FolderKanbanIcon,
	LandmarkIcon,
	LayersIcon,
	PieChartIcon,
	SettingsIcon,
	SparklesIcon
} from 'lucide-react';
import type React from 'react';
import { Link } from 'react-router-dom';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useSession } from '@/hooks/use-session';

export const DashboardPage: React.FC = () => {
	const {
		activeTahun,
		isRiAuthenticated,
		riSession,
		isPetaAuthenticated,
		petaSession,
		openAuthModal
	} = useSession();

	const handleDebug = () => {
		window.electronIPC.rencService('debugUrls');
	};

	const modulesRi = [
		{
			title: 'Data Master Perencanaan',
			desc:
				'Sinkronisasi 9 entitas referensi dan data master SIPD-RI (Akun, Sumber Dana, Standar Harga, SKPD, dll)',
			path: '/module/perencanaan-master',
			badge: 'Master Cards'
		},
		{
			title: 'Dokumen RKA Perencanaan',
			desc:
				'Sinkronisasi Jadwal dan 13 entitas dokumen rencana kerja anggaran (RKA) SKPD berbasis kartu',
			path: '/module/perencanaan-rka',
			badge: 'RKA Cards'
		}
	];

	const modulesPeta = [
		{
			title: 'Data Penatausahaan Keuangan',
			desc:
				'Pusat sinkronisasi kartu entitas Jadwal DPA, SKPD, BL Sub Giat, RAK Belanja, dan SPJ Fungsional',
			path: '/module/penatausahaan-peta',
			badge: 'Keuangan Cards'
		}
	];

	return (
		<div className='text-foreground z-0 mx-auto flex max-w-7xl flex-col gap-6 p-6'>
			{/* Hero Banner Header */}
			<div className='border-border bg-card relative z-0 overflow-hidden rounded-2xl border p-6 shadow-sm md:p-8'>
				<div className='pointer-events-none absolute -right-10 -bottom-10 opacity-5'>
					<DatabaseIcon className='text-primary size-96' />
				</div>
				<div className='relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center'>
					<div className='max-w-2xl space-y-2'>
						<div className='flex items-center gap-2'>
							<Badge
								variant='outline'
								className='bg-primary/10 text-primary border-primary/20 gap-1.5 px-2.5 py-0.5 text-xs font-semibold'
							>
								<SparklesIcon className='size-3.5' /> DigiLH Sync v2.0 Engine
							</Badge>
							<Badge variant='default' className='gap-1.5 px-2.5 py-0.5 text-xs font-medium'>
								<CheckCircle2Icon className='size-3.5' /> SQLite Ready
							</Badge>
						</div>
						<h1 className='text-foreground text-2xl font-extrabold tracking-tight md:text-3xl'>
							Dashboard Sinkronisasi SIPD
						</h1>
						<p className='text-muted-foreground text-sm leading-relaxed'>
							Pusat kontrol ekstraksi, harmonisasi, dan sinkronisasi data SIPD Perencanaan (RI) &
							Penatausahaan Keuangan (PETA) ke SQLite Local Staging Engine dan Server DigiLH.
						</p>
					</div>

					<div className='flex shrink-0 flex-wrap items-center gap-3'>
						<Button
							variant='outline'
							size='sm'
							onClick={handleDebug}
							className='cursor-pointer gap-2 text-xs font-medium'
						>
							Debug
						</Button>
						<Link to='/settings'>
							<Button variant='default' size='sm' className='cursor-pointer gap-2 text-xs font-medium'>
								<SettingsIcon className='size-3.5' /> Pengaturan App
							</Button>
						</Link>
					</div>
				</div>
			</div>

			{/* Stat Summary Cards */}
			<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
				{/* Card 1: Tahun Anggaran */}
				<div className='border-border bg-card hover:border-primary/40 flex items-center gap-4 rounded-xl border p-4 shadow-2xs transition-all'>
					<div className='shrink-0 rounded-lg bg-blue-500/10 p-3 text-blue-500'>
						<CalendarIcon className='size-6' />
					</div>
					<div>
						<p className='text-muted-foreground text-xs font-medium'>Tahun Anggaran</p>
						<h3 className='text-foreground text-xl font-bold tracking-tight'>{activeTahun}</h3>
						<p className='text-muted-foreground mt-0.5 text-[10px]'>Aktif di Local App</p>
					</div>
				</div>

				{/* Card 2: Target Daerah */}
				<div className='border-border bg-card hover:border-primary/40 flex items-center gap-4 rounded-xl border p-4 shadow-2xs transition-all'>
					<div className='shrink-0 rounded-lg bg-emerald-500/10 p-3 text-emerald-500'>
						<BuildingIcon className='size-6' />
					</div>
					<div>
						<p className='text-muted-foreground text-xs font-medium'>Target Daerah</p>
						<h3 className='text-foreground text-xl font-bold tracking-tight'>Kab. Lembata</h3>
						<p className='text-muted-foreground mt-0.5 text-[10px]'>
							ID Daerah: {riSession?.idDaerah || petaSession?.idDaerah || 424}
						</p>
					</div>
				</div>

				{/* Card 3: SIPD-RI Status */}
				<div
					onClick={() => !isRiAuthenticated && openAuthModal('ri')}
					className={`border-border bg-card hover:border-primary/40 flex items-center gap-4 rounded-xl border p-4 shadow-2xs transition-all ${!isRiAuthenticated ? 'cursor-pointer' : ''}`}
				>
					<div
						className={`shrink-0 rounded-lg p-3 ${isRiAuthenticated ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}
					>
						<LandmarkIcon className='size-6' />
					</div>
					<div className='min-w-0 flex-1'>
						<div className='flex items-center justify-between gap-1'>
							<p className='text-muted-foreground truncate text-xs font-medium'>SIPD-RI (RI)</p>
							<Badge
								variant={isRiAuthenticated ? 'default' : 'secondary'}
								className='shrink-0 px-1.5 py-0 text-[10px]'
							>
								{isRiAuthenticated ? 'Aktif' : 'Off'}
							</Badge>
						</div>
						<h3 className='text-foreground mt-1 truncate text-xs font-semibold tracking-tight'>
							{riSession ? riSession.namaUser || 'Sesi Terhubung' : 'Klik untuk Login'}
						</h3>
						<p className='text-muted-foreground mt-0.5 truncate text-[10px]'>Modul Perencanaan</p>
					</div>
				</div>

				{/* Card 4: SIPD Peta Status */}
				<div
					onClick={() => !isPetaAuthenticated && openAuthModal('peta')}
					className={`border-border bg-card hover:border-primary/40 flex items-center gap-4 rounded-xl border p-4 shadow-2xs transition-all ${!isPetaAuthenticated ? 'cursor-pointer' : ''}`}
				>
					<div
						className={`shrink-0 rounded-lg p-3 ${isPetaAuthenticated ? 'bg-purple-500/10 text-purple-500' : 'bg-amber-500/10 text-amber-500'}`}
					>
						<PieChartIcon className='size-6' />
					</div>
					<div className='min-w-0 flex-1'>
						<div className='flex items-center justify-between gap-1'>
							<p className='text-muted-foreground truncate text-xs font-medium'>SIPD PETA</p>
							<Badge
								variant={isPetaAuthenticated ? 'default' : 'secondary'}
								className='shrink-0 px-1.5 py-0 text-[10px]'
							>
								{isPetaAuthenticated ? 'Aktif' : 'Off'}
							</Badge>
						</div>
						<h3 className='text-foreground mt-1 truncate text-xs font-semibold tracking-tight'>
							{petaSession ? petaSession.namaUser || 'Sesi Terhubung' : 'Klik untuk Login'}
						</h3>
						<p className='text-muted-foreground mt-0.5 truncate text-[10px]'>Modul Keuangan</p>
					</div>
				</div>
			</div>

			{/* Engine Sync Flow Infographic */}
			<div className='border-border bg-muted/30 rounded-xl border p-4 sm:p-5'>
				<div className='mb-3 flex items-center gap-2'>
					<ActivityIcon className='text-primary size-4' />
					<h3 className='text-foreground text-xs font-bold tracking-wider uppercase'>
						Alur Kerja Sinkronisasi Data
					</h3>
				</div>
				<div className='grid grid-cols-1 gap-3 text-xs md:grid-cols-3'>
					<div className='bg-card border-border/60 flex items-center gap-3 rounded-lg border p-3'>
						<div className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full font-bold'>
							1
						</div>
						<div>
							<strong className='text-foreground block'>Fetch SIPD API</strong>
							<span className='text-muted-foreground text-[11px]'>Scraping data dari SIPD-RI & PETA</span>
						</div>
					</div>
					<div className='bg-card border-border/60 flex items-center gap-3 rounded-lg border p-3'>
						<div className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full font-bold'>
							2
						</div>
						<div>
							<strong className='text-foreground block'>SQLite Staging Engine</strong>
							<span className='text-muted-foreground text-[11px]'>
								Penyimpanan lokal & harmonisasi schema
							</span>
						</div>
					</div>
					<div className='bg-card border-border/60 flex items-center gap-3 rounded-lg border p-3'>
						<div className='bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full font-bold'>
							3
						</div>
						<div>
							<strong className='text-foreground block'>Push Sync Core</strong>
							<span className='text-muted-foreground text-[11px]'>Kirim data bersih ke Server DigiLH</span>
						</div>
					</div>
				</div>
			</div>

			{/* Modules Section: SIPD Perencanaan (RI) */}
			<div className='space-y-3'>
				<div className='border-border flex items-center justify-between border-b pb-2'>
					<div className='flex items-center gap-2'>
						<FolderKanbanIcon className='text-primary size-5' />
						<h2 className='text-foreground text-base font-bold tracking-tight'>
							Modul SIPD Perencanaan (SIPD-RI)
						</h2>
					</div>
					<Badge variant='outline' className='text-xs font-normal'>
						{modulesRi.length} Modul
					</Badge>
				</div>

				<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{modulesRi.map((m) => (
						<div
							key={m.path}
							className='group border-border bg-card hover:border-primary/50 relative flex flex-col justify-between rounded-xl border p-5 shadow-2xs transition-all duration-200 hover:shadow-md'
						>
							<div className='space-y-2'>
								<div className='flex items-center justify-between'>
									<Badge
										variant='secondary'
										className='px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase'
									>
										{m.badge}
									</Badge>
									<span className='text-muted-foreground group-hover:text-primary transition-colors'>
										<ArrowRightIcon className='size-4 transform transition-transform group-hover:translate-x-1' />
									</span>
								</div>
								<h3 className='text-foreground group-hover:text-primary text-sm leading-tight font-bold transition-colors'>
									{m.title}
								</h3>
								<p className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>{m.desc}</p>
							</div>

							<div className='border-border/40 mt-2 border-t pt-4'>
								<Link to={m.path} className='block w-full'>
									<Button
										variant='outline'
										size='sm'
										className='group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary w-full cursor-pointer justify-between text-xs font-medium transition-all'
									>
										<span>Buka Modul</span>
										<ArrowRightIcon className='size-3.5' />
									</Button>
								</Link>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Modules Section: SIPD Penatausahaan (PETA) */}
			<div className='space-y-3 pt-2'>
				<div className='border-border flex items-center justify-between border-b pb-2'>
					<div className='flex items-center gap-2'>
						<LayersIcon className='size-5 text-purple-500' />
						<h2 className='text-foreground text-base font-bold tracking-tight'>
							Modul SIPD Penatausahaan Keuangan (PETA)
						</h2>
					</div>
					<Badge variant='outline' className='text-xs font-normal'>
						{modulesPeta.length} Modul
					</Badge>
				</div>

				<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
					{modulesPeta.map((m) => (
						<div
							key={m.path}
							className='group border-border bg-card relative flex flex-col justify-between rounded-xl border p-5 shadow-2xs transition-all duration-200 hover:border-purple-500/50 hover:shadow-md'
						>
							<div className='space-y-2'>
								<div className='flex items-center justify-between'>
									<Badge
										variant='secondary'
										className='border-purple-500/20 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-purple-500 uppercase'
									>
										{m.badge}
									</Badge>
									<span className='text-muted-foreground transition-colors group-hover:text-purple-500'>
										<ArrowRightIcon className='size-4 transform transition-transform group-hover:translate-x-1' />
									</span>
								</div>
								<h3 className='text-foreground text-sm leading-tight font-bold transition-colors group-hover:text-purple-500'>
									{m.title}
								</h3>
								<p className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>{m.desc}</p>
							</div>

							<div className='border-border/40 mt-2 border-t pt-4'>
								<Link to={m.path} className='block w-full'>
									<Button
										variant='outline'
										size='sm'
										className='w-full cursor-pointer justify-between text-xs font-medium transition-all group-hover:border-purple-600 group-hover:bg-purple-600 group-hover:text-white'
									>
										<span>Buka Modul</span>
										<ArrowRightIcon className='size-3.5' />
									</Button>
								</Link>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
