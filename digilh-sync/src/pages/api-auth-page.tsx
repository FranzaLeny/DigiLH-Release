import { getErrorMessage } from '@shared/utils/error';
import {
	CheckCircle2Icon,
	LogInIcon,
	LogOutIcon,
	ServerIcon,
	ShieldAlertIcon,
	ShieldCheckIcon
} from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { useSession } from '@/hooks/use-session';

export const ApiAuthPage: React.FC = () => {
	const [status, setStatus] = useState<string>('');
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const { user, isAuthenticated, logout, openAuthModal } = useSession();

	const handleLogout = async () => {
		setIsLoading(true);
		setStatus('Sedang logout dari API Backend...');
		try {
			await logout();
			setStatus('Berhasil logout.');
		} catch (err: unknown) {
			setStatus(`Error logout: ${getErrorMessage(err)}`);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='text-foreground animate-in fade-in mx-auto flex max-w-2xl flex-col gap-6 py-4 duration-300'>
			<div className='border-border/80 from-card/80 via-card to-card/90 relative overflow-hidden rounded-2xl border bg-gradient-to-r p-6 shadow-sm backdrop-blur-md'>
				<div className='pointer-events-none absolute -top-8 -right-8 size-40 rounded-full bg-blue-500/10 blur-3xl' />
				<div className='relative z-10 flex items-center gap-4'>
					<div className='rounded-xl border border-blue-500/20 bg-blue-500/15 p-2.5 text-blue-600 shadow-xs dark:text-blue-400'>
						<ServerIcon className='size-6' />
					</div>
					<div>
						<h1 className='text-2xl font-bold tracking-tight'>API Backend (DigiLH)</h1>
						<p className='text-muted-foreground mt-1 text-xs'>
							Otentikasi khusus scraper untuk sinkronisasi data dengan server lokal/DigiLH.
						</p>
					</div>
				</div>
			</div>

			{status && (
				<Badge
					variant={status.includes('Error') || status.includes('Gagal') ? 'destructive' : 'default'}
					className='animate-in slide-in-from-top-2 w-full justify-center rounded-xl px-4 py-2.5 text-center text-xs font-medium shadow-xs duration-200'
				>
					{status}
				</Badge>
			)}

			<div className='border-border/80 bg-card rounded-2xl border p-6 shadow-sm backdrop-blur-md'>
				<div className='border-border/60 mb-6 flex items-center justify-between border-b pb-4'>
					<div>
						<h2 className='text-foreground flex items-center gap-2 text-base font-bold'>
							<span>Status Koneksi Backend</span>
						</h2>
					</div>
					<Badge
						variant={isAuthenticated ? 'default' : 'destructive'}
						className={`gap-1.5 px-3 py-1 ${
							isAuthenticated
								? 'border border-blue-500/30 bg-blue-500/15 text-blue-600 dark:text-blue-400'
								: ''
						}`}
					>
						{isAuthenticated ? <CheckCircle2Icon className='size-3.5' /> : null}
						{isAuthenticated ? 'Perangkat Terdaftar (API Key)' : 'Belum Terhubung'}
					</Badge>
				</div>

				{isAuthenticated ? (
					<div className='space-y-4 rounded-xl border border-blue-500/25 bg-blue-500/10 p-5 shadow-2xs'>
						<div className='flex items-center gap-2.5 text-sm font-semibold text-blue-600 dark:text-blue-400'>
							<ShieldCheckIcon className='size-5 shrink-0' />
							<span>Perangkat ini telah mendapatkan API Key valid dari server.</span>
						</div>
						<p className='text-muted-foreground text-xs leading-relaxed'>
							Semua request dari scraper ke backend saat ini menggunakan API Key khusus perangkat secara
							otomatis.
						</p>

						<div className='grid grid-cols-2 gap-3 pt-1 text-xs'>
							<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
								<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
									Username
								</span>
								<strong className='text-foreground block truncate text-sm'>{user?.username || '-'}</strong>
							</div>
							<div className='bg-background/80 border-border/50 space-y-1 rounded-lg border p-3.5 shadow-2xs'>
								<span className='text-muted-foreground block text-[10px] font-bold tracking-wider uppercase'>
									Nama
								</span>
								<strong className='text-foreground block truncate text-sm'>{user?.name || '-'}</strong>
							</div>
						</div>

						<Button
							type='button'
							variant='outline'
							onClick={handleLogout}
							disabled={isLoading}
							className='text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30 mt-2 h-10 w-full cursor-pointer gap-2 rounded-xl text-xs font-medium'
						>
							<LogOutIcon className='size-4' />{' '}
							{isLoading ? 'Memproses...' : 'Cabut Akses Perangkat (Logout)'}
						</Button>
					</div>
				) : (
					<div className='border-border bg-muted/20 flex flex-col items-center space-y-4 rounded-xl border border-dashed p-6 text-center'>
						<ShieldAlertIcon className='text-muted-foreground/60 size-12' />
						<div className='max-w-sm space-y-1'>
							<h3 className='text-base font-semibold'>Perangkat Belum Terhubung</h3>
							<p className='text-muted-foreground text-xs leading-relaxed'>
								Silakan hubungkan perangkat Anda ke API Backend (DigiLH) untuk dapat menyinkronkan data.
							</p>
						</div>
						<Button
							type='button'
							onClick={() => openAuthModal('api')}
							className='h-11 cursor-pointer gap-2 rounded-xl bg-blue-600 px-6 text-xs font-semibold text-white shadow-md hover:bg-blue-700'
						>
							<LogInIcon className='size-4' /> Hubungkan Perangkat (Login API)
						</Button>
					</div>
				)}
			</div>
		</div>
	);
};
