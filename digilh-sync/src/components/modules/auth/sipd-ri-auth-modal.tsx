import { getAppConfig } from '@shared/utils/app-config';
import { getErrorMessage } from '@shared/utils/error';
import {
	BuildingIcon,
	EyeIcon,
	EyeOffIcon,
	KeyRoundIcon,
	LandmarkIcon,
	UserIcon,
	XIcon
} from 'lucide-react';
import type React from 'react';
import { useEffect, useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Dialog, DialogPopup, DialogTitle } from '@/components/ui/shadcn/dialog';
import { Field, FieldLabel } from '@/components/ui/shadcn/field';
import { Input } from '@/components/ui/shadcn/input';
import { useSession } from '@/hooks/use-session';

interface SipdRiAuthModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export const SipdRiAuthModal: React.FC<SipdRiAuthModalProps> = ({ isOpen, onClose }) => {
	const { activeTahun, refetchRiSession } = useSession();
	const appConfig = getAppConfig();

	const [idDaerah, setIdDaerah] = useState<number>(appConfig.id_daerah || 424);
	const [username, setUsername] = useState<string>(appConfig.sipd_ri_username || '');
	const [password, setPassword] = useState<string>(appConfig.sipd_ri_password || '');
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [status, setStatus] = useState<string>('');
	const [isLoading, setIsLoading] = useState<boolean>(false);

	useEffect(() => {
		if (isOpen) {
			setStatus('');
			setIsLoading(false);
			const cfg = getAppConfig();
			setIdDaerah(cfg.id_daerah || 424);
			setUsername(cfg.sipd_ri_username || '');
			setPassword(cfg.sipd_ri_password || '');
		}
	}, [isOpen]);

	const handleLoginRi = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setStatus('Proses otentikasi SIPD-RI...');

		try {
			const res = await window.electronIPC.rencService('loginSipdRi', {
				username,
				password,
				id_daerah: idDaerah,
				tahun: activeTahun
			});

			if ('error' in res && res.error) throw new Error(res.error);
			if (!res) throw new Error('Gagal login ke SIPD-RI');

			setStatus('Login SIPD-RI Berhasil!');
			await refetchRiSession();
			setIsLoading(false);
			setTimeout(() => {
				onClose();
			}, 500);
		} catch (err: unknown) {
			setIsLoading(false);
			setStatus(`Error: ${getErrorMessage(err)}`);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<DialogPopup
				showCloseButton={false}
				className='border-border bg-card text-card-foreground rounded-xl border p-6 shadow-2xl sm:max-w-md'
			>
				{/* Dialog Header */}
				<div className='border-border mb-4 flex items-center justify-between border-b pb-4'>
					<div className='flex items-center gap-2.5'>
						<div className='rounded-lg border border-emerald-500/20 bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400'>
							<LandmarkIcon className='size-5' />
						</div>
						<div>
							<DialogTitle className='text-base font-bold tracking-tight'>
								Otentikasi SIPD Perencanaan (RI)
							</DialogTitle>
							<p className='text-muted-foreground mt-0.5 text-xs'>Tahun Anggaran {activeTahun}</p>
						</div>
					</div>
					<Button
						type='button'
						variant='ghost'
						size='icon-xs'
						onClick={onClose}
						className='text-muted-foreground hover:text-foreground cursor-pointer'
					>
						<XIcon className='size-4' />
					</Button>
				</div>

				{/* Alert / Status Badge */}
				{status && (
					<Badge
						variant={status.includes('Error') || status.includes('Gagal') ? 'destructive' : 'default'}
						className='mb-4 w-full justify-center px-3 py-1.5 text-center text-xs leading-tight font-medium wrap-break-word'
					>
						{status}
					</Badge>
				)}

				<form onSubmit={handleLoginRi} className='space-y-4'>
					<Field>
						<FieldLabel htmlFor='riIdDaerah' className='flex items-center gap-1.5 text-xs font-semibold'>
							<BuildingIcon className='text-muted-foreground size-3.5' />
							<span>ID Daerah</span>
						</FieldLabel>
						<Input
							id='riIdDaerah'
							type='number'
							className='w-full'
							value={idDaerah}
							onChange={(e) => setIdDaerah(Number(e.target.value))}
							required
						/>
					</Field>

					<Field>
						<FieldLabel htmlFor='riUsername' className='flex items-center gap-1.5 text-xs font-semibold'>
							<UserIcon className='text-muted-foreground size-3.5' />
							<span>Username SIPD-RI</span>
						</FieldLabel>
						<Input
							id='riUsername'
							type='text'
							className='w-full'
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							placeholder='Masukkan Username'
							required
						/>
					</Field>

					<Field>
						<FieldLabel htmlFor='riPassword' className='flex items-center gap-1.5 text-xs font-semibold'>
							<KeyRoundIcon className='text-muted-foreground size-3.5' />
							<span>Password</span>
						</FieldLabel>
						<div className='relative flex items-center'>
							<Input
								id='riPassword'
								type={showPassword ? 'text' : 'password'}
								className='w-full pr-10'
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder='Masukkan Password'
								required
							/>
							<Button
								type='button'
								variant='ghost'
								size='icon-xs'
								onClick={() => setShowPassword(!showPassword)}
								className='text-muted-foreground hover:text-foreground absolute right-2 cursor-pointer rounded-lg'
							>
								{showPassword ? <EyeOffIcon className='size-4' /> : <EyeIcon className='size-4' />}
							</Button>
						</div>
					</Field>

					<div className='border-border mt-6 flex items-center justify-end gap-2.5 border-t pt-4'>
						<Button
							type='button'
							variant='outline'
							onClick={onClose}
							disabled={isLoading}
							className='cursor-pointer text-xs'
						>
							Batal
						</Button>
						<Button
							type='submit'
							variant='default'
							disabled={isLoading}
							className='min-w-28 cursor-pointer bg-emerald-600 text-xs text-white hover:bg-emerald-700'
						>
							{isLoading ? 'Memproses...' : 'Login SIPD-RI'}
						</Button>
					</div>
				</form>
			</DialogPopup>
		</Dialog>
	);
};
