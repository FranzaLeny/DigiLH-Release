import {
	CalendarIcon,
	CheckCircle2Icon,
	LandmarkIcon,
	LogInIcon,
	LogOutIcon,
	PieChartIcon,
	SettingsIcon,
	ShieldAlertIcon
} from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { SelectField } from '@/components/fields';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useSession } from '@/hooks/use-session';

export const SettingsPage: React.FC = () => {
	const { authType: paramAuthType } = useParams<{ authType?: string }>();
	const [activeTab, setActiveTab] = useState<'ri' | 'peta'>(
		paramAuthType === 'peta' ? 'peta' : 'ri'
	);

	const {
		activeTahun,
		setActiveTahun,
		riSession,
		isRiAuthenticated,
		logoutRi,
		petaSession,
		isPetaAuthenticated,
		logoutPeta,
		openAuthModal
	} = useSession();

	useEffect(() => {
		if (paramAuthType === 'peta' || paramAuthType === 'ri') {
			setActiveTab(paramAuthType);
		}
	}, [paramAuthType]);

	const handleTahunChange = (val: number) => {
		setActiveTahun(val);
	};

	return (
		<div className='text-foreground animate-in fade-in mx-auto flex max-w-3xl flex-col gap-6 py-4 duration-300'>
			{/* Header Card */}
			<div className='border-border/80 from-card/80 via-card to-card/90 relative overflow-hidden rounded-2xl border bg-gradient-to-r p-6 shadow-sm backdrop-blur-md'>
				<div className='bg-primary/10 pointer-events-none absolute -top-8 -right-8 size-40 rounded-full blur-3xl' />
				<div className='relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center'>
					<div className='space-y-1.5'>
						<div className='flex items-center gap-2.5'>
							<div className='bg-primary/15 text-primary border-primary/20 rounded-xl border p-2.5 shadow-xs'>
								<SettingsIcon className='size-5' />
							</div>
							<h1 className='from-foreground via-foreground to-muted-foreground bg-gradient-to-r bg-clip-text text-2xl font-bold tracking-tight text-transparent'>
								Otentikasi & Konfigurasi App
							</h1>
						</div>
						<p className='text-muted-foreground max-w-lg text-xs leading-relaxed'>
							Kelola otentikasi sesi login SIPD Perencanaan (RI), Penatausahaan Keuangan (PETA), dan Tahun
							Anggaran aktif.
						</p>
					</div>

					<div className='bg-muted/40 border-border/60 flex shrink-0 items-center gap-2.5 rounded-xl border p-2 shadow-2xs'>
						<CalendarIcon className='text-primary size-4 shrink-0' />
						<div className='flex flex-col'>
							<span className='text-muted-foreground text-[10px] font-bold tracking-wider uppercase'>
								Tahun Aktif
							</span>
							<SelectField
								value={activeTahun}
								onValueChange={(val) => {
									if (val) handleTahunChange(Number(val));
								}}
								options={[
									{ label: '2024', value: 2024 },
									{ label: '2025', value: 2025 },
									{ label: '2026', value: 2026 },
									{ label: '2027', value: 2027 },
									{ label: '2028', value: 2028 }
								]}
								className='w-24 border-0 p-0 text-xs font-semibold shadow-none focus-within:ring-0'
							/>
						</div>
					</div>
				</div>
			</div>

			{/* System Selector Segmented Tabs */}
			<div className='bg-muted/60 border-border/60 grid grid-cols-2 gap-1.5 rounded-xl border p-1.5 shadow-2xs'>
				<button
					type='button'
					onClick={() => setActiveTab('ri')}
					className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-xs font-medium transition-all ${
						activeTab === 'ri'
							? 'bg-background text-foreground border-border/60 border font-semibold shadow-xs'
							: 'text-muted-foreground hover:text-foreground hover:bg-background/40'
					}`}
				>
					<LandmarkIcon className={`size-4 ${activeTab === 'ri' ? 'text-emerald-500' : ''}`} />
					<span>SIPD Perencanaan (RI)</span>
					<Badge
						variant={isRiAuthenticated ? 'default' : 'secondary'}
						className={`px-1.5 py-0 text-[10px] ${
							isRiAuthenticated
								? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
								: ''
						}`}
					>
						{isRiAuthenticated ? 'Aktif' : 'Off'}
					</Badge>
				</button>

				<button
					type='button'
					onClick={() => setActiveTab('peta')}
					className={`flex cursor-pointer items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-xs font-medium transition-all ${
						activeTab === 'peta'
							? 'bg-background text-foreground border-border/60 border font-semibold shadow-xs'
							: 'text-muted-foreground hover:text-foreground hover:bg-background/40'
					}`}
				>
					<PieChartIcon className={`size-4 ${activeTab === 'peta' ? 'text-purple-500' : ''}`} />
					<span>SIPD Keuangan (PETA)</span>
					<Badge
						variant={isPetaAuthenticated ? 'default' : 'secondary'}
						className={`px-1.5 py-0 text-[10px] ${
							isPetaAuthenticated
								? 'border border-purple-500/30 bg-purple-500/15 text-purple-600 dark:text-purple-400'
								: ''
						}`}
					>
						{isPetaAuthenticated ? 'Aktif' : 'Off'}
					</Badge>
				</button>
			</div>

			{/* Main Session Info Container */}
			<div className='border-border/80 bg-card rounded-2xl border p-6 shadow-sm backdrop-blur-md'>
				{/* Tab 1: SIPD Perencanaan (RI) */}
				{activeTab === 'ri' && (
					<div className='space-y-6'>
						<div className='border-border/60 flex items-center justify-between border-b pb-4'>
							<div>
								<h2 className='text-foreground flex items-center gap-2 text-base font-bold'>
									<span>Sesi Perencanaan (SIPD-RI)</span>
								</h2>
								<p className='text-muted-foreground mt-0.5 text-xs'>sipd-ri.kemendagri.go.id</p>
							</div>
							<Badge
								variant={isRiAuthenticated ? 'default' : 'destructive'}
								className={`gap-1.5 px-3 py-1 ${
									isRiAuthenticated
										? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
										: ''
								}`}
							>
								{isRiAuthenticated ? <CheckCircle2Icon className='size-3.5' /> : null}
								{isRiAuthenticated ? 'Sesi Terhubung' : 'Belum Login'}
							</Badge>
						</div>

						{isRiAuthenticated && riSession ? (
							<div className='space-y-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-5 shadow-2xs'>
								<div className='flex items-center gap-2.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400'>
									<CheckCircle2Icon className='size-5 shrink-0' />
									<span>Profil Sesi Perencanaan (SIPD-RI) Aktif</span>
								</div>

								<div className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											Nama User
										</span>
										<strong className='text-foreground block truncate text-sm'>
											{riSession.namaUser || '-'}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											ID User (number)
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{riSession.idUser}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											ID Daerah
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{riSession.idDaerah}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											Tahun
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{riSession.tahun}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 col-span-1 space-y-1 rounded-lg border p-3.5 shadow-2xs md:col-span-2'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											SKPD (ID: {riSession.idSkpd})
										</span>
										<strong className='text-foreground block text-sm leading-snug'>
											{riSession.namaSkpd || '-'}
										</strong>
									</div>
								</div>

								<Button
									type='button'
									variant='outline'
									onClick={logoutRi}
									className='text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30 h-10 w-full cursor-pointer gap-2 rounded-xl text-xs font-medium'
								>
									<LogOutIcon className='size-4' /> Logout / Hapus Sesi SIPD-RI
								</Button>
							</div>
						) : (
							<div className='border-border bg-muted/20 flex flex-col items-center space-y-3 rounded-xl border border-dashed p-6 text-center'>
								<ShieldAlertIcon className='text-muted-foreground/60 size-10' />
								<div className='max-w-sm space-y-1'>
									<h3 className='text-sm font-semibold'>Sesi SIPD-RI Belum Aktif</h3>
									<p className='text-muted-foreground text-xs'>
										Anda dapat memicu login sekarang atau saat melakukan scraping data dari SIPD-RI.
									</p>
								</div>
								<Button
									type='button'
									onClick={() => openAuthModal('ri')}
									className='h-10 cursor-pointer gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700'
								>
									<LogInIcon className='size-4' /> Login SIPD-RI
								</Button>
							</div>
						)}
					</div>
				)}

				{/* Tab 2: SIPD Keuangan (PETA) */}
				{activeTab === 'peta' && (
					<div className='space-y-6'>
						<div className='border-border/60 flex items-center justify-between border-b pb-4'>
							<div>
								<h2 className='text-foreground flex items-center gap-2 text-base font-bold'>
									<span>Sesi Keuangan (SIPD PETA)</span>
								</h2>
								<p className='text-muted-foreground mt-0.5 text-xs'>service.sipd.kemendagri.go.id</p>
							</div>
							<Badge
								variant={isPetaAuthenticated ? 'default' : 'destructive'}
								className={`gap-1.5 px-3 py-1 ${
									isPetaAuthenticated
										? 'border border-purple-500/30 bg-purple-500/15 text-purple-600 dark:text-purple-400'
										: ''
								}`}
							>
								{isPetaAuthenticated ? <CheckCircle2Icon className='size-3.5' /> : null}
								{isPetaAuthenticated ? 'Sesi Terhubung' : 'Belum Login'}
							</Badge>
						</div>

						{isPetaAuthenticated && petaSession ? (
							<div className='space-y-4 rounded-xl border border-purple-500/25 bg-purple-500/10 p-5 shadow-2xs'>
								<div className='flex items-center gap-2.5 text-sm font-semibold text-purple-600 dark:text-purple-400'>
									<CheckCircle2Icon className='size-5 shrink-0' />
									<span>Profil Sesi Keuangan (SIPD Peta) Aktif untuk Tahun {activeTahun}</span>
								</div>

								<div className='grid gap-3 text-xs sm:grid-cols-2 md:grid-cols-3'>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											Nama User
										</span>
										<strong className='text-foreground block truncate text-sm'>
											{petaSession.namaUser || '-'}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											Jabatan / Role
										</span>
										<strong className='text-foreground block truncate text-sm'>
											{petaSession.namaRole || '-'}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											ID User (number)
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{petaSession.idUser}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											ID Daerah
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{petaSession.idDaerah}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 col-span-1 space-y-1 rounded-lg border p-3.5 shadow-2xs md:col-span-2'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											Tahun
										</span>
										<strong className='text-foreground block truncate font-mono text-sm'>
											{petaSession.tahun}
										</strong>
									</div>
									<div className='bg-background/80 border-border/50 col-span-1 space-y-1 rounded-lg border p-3.5 shadow-2xs sm:col-span-2 md:col-span-3'>
										<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
											SKPD (ID: {petaSession.idSkpd})
										</span>
										<strong className='text-foreground block text-sm leading-snug'>
											{petaSession.namaSkpd || '-'}
										</strong>
									</div>
								</div>

								<Button
									type='button'
									variant='outline'
									onClick={logoutPeta}
									className='text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30 h-10 w-full cursor-pointer gap-2 rounded-xl text-xs font-medium'
								>
									<LogOutIcon className='size-4' /> Logout / Hapus Sesi SIPD PETA
								</Button>
							</div>
						) : (
							<div className='border-border bg-muted/20 flex flex-col items-center space-y-3 rounded-xl border border-dashed p-6 text-center'>
								<ShieldAlertIcon className='text-muted-foreground/60 size-10' />
								<div className='max-w-sm space-y-1'>
									<h3 className='text-sm font-semibold'>Sesi SIPD PETA Belum Aktif</h3>
									<p className='text-muted-foreground text-xs'>
										Anda dapat memicu login sekarang atau saat melakukan scraping data dari SIPD PETA.
									</p>
								</div>
								<Button
									type='button'
									onClick={() => openAuthModal('peta')}
									className='h-10 cursor-pointer gap-2 rounded-xl bg-purple-600 px-5 text-xs font-semibold text-white shadow-xs hover:bg-purple-700'
								>
									<LogInIcon className='size-4' /> Login SIPD PETA
								</Button>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};
