import type {
	ItemPreLoginSipdPetaResponse,
	PreLoginSipdPetaPayload,
	SipdPetaProfile
} from '@shared/types/sipd-penatausahaan/auth';
import { getAppConfig } from '@shared/utils/app-config';
import { getErrorMessage } from '@shared/utils/error';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
import {
	BuildingIcon,
	EyeIcon,
	EyeOffIcon,
	KeyRoundIcon,
	PieChartIcon,
	RefreshCwIcon,
	ShieldCheckIcon,
	UserIcon,
	XIcon
} from 'lucide-react';
import type React from 'react';
import { useCallback, useEffect, useState } from 'react';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Dialog, DialogPopup, DialogTitle } from '@/components/ui/shadcn/dialog';
import { Field, FieldLabel } from '@/components/ui/shadcn/field';
import { Input } from '@/components/ui/shadcn/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/shadcn/input-otp';
import { useSession } from '@/hooks/use-session';

interface SipdPetaAuthModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export const SipdPetaAuthModal: React.FC<SipdPetaAuthModalProps> = ({ isOpen, onClose }) => {
	const { activeTahun, refetchPetaSession } = useSession();
	const appConfig = getAppConfig();

	const [idDaerah, setIdDaerah] = useState<number>(appConfig.id_daerah || 424);
	const [username, setUsername] = useState<string>(appConfig.sipd_peta_username || '');
	const [password, setPassword] = useState<string>(appConfig.sipd_peta_password || '');
	const [showPassword, setShowPassword] = useState<boolean>(false);

	const [captchaImg, setCaptchaImg] = useState<string | null>(null);
	const [captchaId, setCaptchaId] = useState<string>('');
	const [captchaSol, setCaptchaSol] = useState<string>('');
	const [petaUsers, setPetaUsers] = useState<
		{ userObj: ItemPreLoginSipdPetaResponse; payload: PreLoginSipdPetaPayload }[]
	>([]);

	const [status, setStatus] = useState<string>('');
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const fetchCaptcha = useCallback(async () => {
		try {
			setStatus('Mengambil Captcha Peta...');
			const res = await window.electronIPC.keuService('getSipdPetaCaptcha', { tahun: activeTahun });
			if ('error' in res && res.error) throw new Error(res.error);
			if (res.captcha_id) {
				setCaptchaId(res.captcha_id);
				setCaptchaImg(`data:image/png;base64,${res.captcha_image}`);
				setCaptchaSol('');
				setStatus('');
			}
		} catch (err: unknown) {
			setStatus(`Gagal mengambil captcha: ${getErrorMessage(err)}`);
		}
	}, [activeTahun]);

	useEffect(() => {
		if (isOpen) {
			setStatus('');
			setIsLoading(false);
			setPetaUsers([]);
			const cfg = getAppConfig();
			setIdDaerah(cfg.id_daerah || 424);
			setUsername(cfg.sipd_peta_username || '');
			setPassword(cfg.sipd_peta_password || '');
			fetchCaptcha();
		}
	}, [isOpen, fetchCaptcha]);

	const handlePreLoginPeta = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!captchaSol || captchaSol.length < 5) {
			setStatus('Silakan isi Captcha terlebih dahulu!');
			return;
		}

		setIsLoading(true);
		setStatus('Proses Pre-Login SIPD Peta...');
		try {
			const cleanUsername = username.replace(/\D/g, '');
			const payload: PreLoginSipdPetaPayload = {
				username: cleanUsername,
				password,
				tahun: activeTahun,
				captcha_id: captchaId,
				captcha_solution: captchaSol,
				remember_me: true
			};

			const { data, error } = await window.electronIPC.keuService('preLoginSipdPeta', payload);
			if (error) throw new Error(error);

			const users = (data || []) as SipdPetaProfile[];
			if (!Array.isArray(users) || users.length === 0) {
				throw new Error('Tidak ada akses role/SKPD yang ditemukan untuk akun ini.');
			}

			if (users.length === 1) {
				await executeFinalLoginPeta(users[0], payload);
			} else {
				setStatus('Silakan pilih salah satu akses/jabatan SKPD:');
				setPetaUsers(users.map((u) => ({ userObj: u, payload })));
				setIsLoading(false);
			}
		} catch (err: unknown) {
			setIsLoading(false);
			setStatus(`Error Pre-Login Peta: ${getErrorMessage(err)}`);
			fetchCaptcha();
		}
	};

	const executeFinalLoginPeta = async (
		selectedUser: ItemPreLoginSipdPetaResponse,
		payload: PreLoginSipdPetaPayload
	) => {
		setIsLoading(true);
		setStatus('Menyelesaikan Otentikasi Peta...');
		try {
			const res = await window.electronIPC.keuService('loginSipdPeta', {
				payload,
				pegawai: selectedUser
			});
			if ('error' in res && res.error) throw new Error(res.error);
			if (!res.success) throw new Error('Gagal Login');

			setStatus('Login SIPD Peta Berhasil!');
			await refetchPetaSession();
			setIsLoading(false);
			setTimeout(() => {
				onClose();
			}, 500);
		} catch (err: unknown) {
			setIsLoading(false);
			setStatus(`Error Final Login: ${getErrorMessage(err)}`);
			fetchCaptcha();
			setPetaUsers([]);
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
						<div className='rounded-lg border border-purple-500/20 bg-purple-500/15 p-2 text-purple-600 dark:text-purple-400'>
							<PieChartIcon className='size-5' />
						</div>
						<div>
							<DialogTitle className='text-base font-bold tracking-tight'>
								Otentikasi SIPD Keuangan (PETA)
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

				{petaUsers.length > 0 ? (
					<div className='space-y-3'>
						<p className='text-muted-foreground text-xs font-medium'>
							Pilih Akses SKPD / Role untuk tahun {activeTahun}:
						</p>
						<div className='flex max-h-64 flex-col gap-2 overflow-y-auto pr-1'>
							{petaUsers.map((item) => (
								<Button
									key={`${item.userObj.id_skpd}-${item.userObj.id_role}-${item.userObj.nama_role}`}
									type='button'
									variant='outline'
									className='group flex h-auto cursor-pointer flex-col items-start justify-start p-3 text-left transition-all hover:border-purple-500 hover:bg-purple-500/5'
									onClick={() => executeFinalLoginPeta(item.userObj, item.payload)}
								>
									<span className='text-foreground text-sm leading-tight font-semibold transition-colors group-hover:text-purple-600'>
										{item.userObj.nama_role}
									</span>
									<span className='text-muted-foreground mt-1 text-xs'>
										{item.userObj.nama_skpd} (ID SKPD: {item.userObj.id_skpd})
									</span>
								</Button>
							))}
						</div>
					</div>
				) : (
					<form onSubmit={handlePreLoginPeta} className='space-y-4'>
						<Field>
							<FieldLabel
								htmlFor='petaIdDaerah'
								className='flex items-center gap-1.5 text-xs font-semibold'
							>
								<BuildingIcon className='text-muted-foreground size-3.5' />
								<span>ID Daerah</span>
							</FieldLabel>
							<Input
								id='petaIdDaerah'
								type='number'
								className='w-full'
								value={idDaerah}
								onChange={(e) => setIdDaerah(Number(e.target.value))}
								required
							/>
						</Field>

						<Field>
							<FieldLabel
								htmlFor='petaUsername'
								className='flex items-center gap-1.5 text-xs font-semibold'
							>
								<UserIcon className='text-muted-foreground size-3.5' />
								<span>NIP / Username PETA</span>
							</FieldLabel>
							<Input
								id='petaUsername'
								type='text'
								className='w-full'
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								placeholder='Masukkan NIP Pegawai'
								required
							/>
						</Field>

						<Field>
							<FieldLabel
								htmlFor='petaPassword'
								className='flex items-center gap-1.5 text-xs font-semibold'
							>
								<KeyRoundIcon className='text-muted-foreground size-3.5' />
								<span>Password</span>
							</FieldLabel>
							<div className='relative flex items-center'>
								<Input
									id='petaPassword'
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
									className='text-muted-foreground hover:text-foreground absolute right-2.5 cursor-pointer rounded-lg'
								>
									{showPassword ? <EyeOffIcon className='size-4' /> : <EyeIcon className='size-4' />}
								</Button>
							</div>
						</Field>

						{/* Captcha Section */}
						<Field className='space-y-2 pt-1'>
							<div className='flex items-center justify-between'>
								<FieldLabel className='flex items-center gap-1.5 text-xs font-semibold'>
									<ShieldCheckIcon className='text-muted-foreground size-3.5' />
									<span>Otentikasi Captcha</span>
								</FieldLabel>
								<Button
									type='button'
									variant='ghost'
									size='icon-xs'
									onClick={fetchCaptcha}
									className='text-muted-foreground hover:text-foreground shrink-0 cursor-pointer rounded-lg'
									title='Refresh Captcha'
								>
									<RefreshCwIcon className='size-3.5' />
								</Button>
							</div>

							<div className='border-border flex min-h-14 items-center justify-center rounded-xl border bg-white p-3 shadow-2xs'>
								{captchaImg ? (
									<img src={captchaImg} alt='Captcha' className='h-10 w-auto object-contain' />
								) : (
									<span className='text-muted-foreground animate-pulse text-xs'>Memuat Captcha...</span>
								)}
							</div>

							<div className='flex justify-center pt-1'>
								<InputOTP
									maxLength={6}
									pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
									value={captchaSol}
									onChange={(val) => setCaptchaSol(val)}
								>
									<InputOTPGroup>
										<InputOTPSlot index={0} />
										<InputOTPSlot index={1} />
										<InputOTPSlot index={2} />
										<InputOTPSlot index={3} />
										<InputOTPSlot index={4} />
										<InputOTPSlot index={5} />
									</InputOTPGroup>
								</InputOTP>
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
								className='min-w-28 cursor-pointer bg-purple-600 text-xs text-white hover:bg-purple-700'
							>
								{isLoading ? 'Memproses...' : 'Login PETA'}
							</Button>
						</div>
					</form>
				)}
			</DialogPopup>
		</Dialog>
	);
};
