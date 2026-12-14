import type {
	ItemPreLoginSipdPetaResponse,
	PreLoginSipdPetaPayload,
	SipdPetaProfile
} from '@shared/types/sipd-penatausahaan/auth';
import { getAppConfig } from '@shared/utils/app-config';
import { getErrorMessage } from '@shared/utils/error';
import {
	BuildingIcon,
	EyeIcon,
	EyeOffIcon,
	KeyRoundIcon,
	LockIcon,
	RefreshCwIcon,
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

interface AuthModalProps {
	isOpen: boolean;
	onClose: () => void;
	authType: 'ri' | 'peta';
	activeTahun: number;
	onLoginSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
	isOpen,
	onClose,
	authType,
	activeTahun,
	onLoginSuccess
}) => {
	const appConfig = getAppConfig();

	const [idDaerah, setIdDaerah] = useState<number>(appConfig.id_daerah || 0);
	const [username, setUsername] = useState<string>(
		authType === 'peta' ? appConfig.sipd_peta_username || '' : appConfig.sipd_ri_username || ''
	);
	const [password, setPassword] = useState<string>(
		authType === 'peta' ? appConfig.sipd_peta_password || '' : appConfig.sipd_ri_password || ''
	);
	const [showPassword, setShowPassword] = useState<boolean>(false);

	// State khusus SIPD Peta
	const [captchaImg, setCaptchaImg] = useState<string | null>(null);
	const [captchaId, setCaptchaId] = useState<string>('');
	const [captchaSol, setCaptchaSol] = useState<string>('');
	const [petaUsers, setPetaUsers] = useState<
		{ userObj: ItemPreLoginSipdPetaResponse; payload: PreLoginSipdPetaPayload }[]
	>([]);

	const [status, setStatus] = useState<string>('');
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const fetchCaptcha = useCallback(async () => {
		if (authType !== 'peta') return;
		try {
			setStatus('Mengambil Captcha Peta...');
			const res = await window.electronIPC.keuService('getSipdPetaCaptcha', { tahun: activeTahun });
			if ('error' in res && res.error) throw new Error(res.error);
			if (res.captcha_id) {
				setCaptchaId(res.captcha_id);
				setCaptchaImg(`data:image/png;base64,${res.captcha_image}`);
				setStatus('');
			}
		} catch (err: unknown) {
			setStatus(`Gagal captcha: ${getErrorMessage(err)}`);
		}
	}, [authType, activeTahun]);

	useEffect(() => {
		if (isOpen) {
			setStatus('');
			setIsLoading(false);
			setPetaUsers([]);
			const config = getAppConfig();
			setIdDaerah(config.id_daerah || 0);
			if (authType === 'peta') {
				setUsername(config.sipd_peta_username || '');
				setPassword(config.sipd_peta_password || '');
				fetchCaptcha();
			} else {
				setUsername(config.sipd_ri_username || '');
				setPassword(config.sipd_ri_password || '');
			}
		}
	}, [isOpen, authType, fetchCaptcha]);

	// Submit handler SIPD-RI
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
			setIsLoading(false);
			setTimeout(() => {
				onLoginSuccess();
				onClose();
			}, 500);
		} catch (err: unknown) {
			setIsLoading(false);
			setStatus(`Error: ${getErrorMessage(err)}`);
		}
	};

	// Submit handler SIPD-Peta (Pre-login)
	const handlePreLoginPeta = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setStatus('Proses Pre-Login SIPD Peta...');
		try {
			const cleanUsername = username.replace(/\D/g, '');
			const payload = {
				id_daerah: idDaerah,
				username: cleanUsername,
				password,
				tahun: activeTahun,
				captcha_id: captchaId,
				captcha_solution: captchaSol,
				remember_me: false
			};

			const { data, error } = await window.electronIPC.keuService('preLoginSipdPeta', payload);
			if (error) throw new Error(error);

			const users = (data || []) as SipdPetaProfile[];
			if (!Array.isArray(users) || users.length === 0) {
				throw new Error('Tidak ada akses role/SKPD yang ditemukan untuk akun ini.');
			}

			if (users.length === 1) {
				executeFinalLoginPeta(users[0], payload);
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

	// Final login SIPD-Peta setelah memilih role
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
			setIsLoading(false);
			setTimeout(() => {
				onLoginSuccess();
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
						<div className='bg-primary/10 text-primary rounded-lg p-2'>
							<LockIcon className='size-5' />
						</div>
						<div>
							<DialogTitle className='text-base font-bold tracking-tight'>
								Otentikasi {authType === 'ri' ? 'SIPD Perencanaan (RI)' : 'SIPD Keuangan (Peta)'}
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

				{/* Role Selection for SIPD Peta */}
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
									className='hover:border-primary group flex h-auto cursor-pointer flex-col items-start justify-start p-3 text-left transition-all'
									onClick={() => executeFinalLoginPeta(item.userObj, item.payload)}
								>
									<span className='text-foreground group-hover:text-primary text-sm leading-tight font-semibold'>
										{item.userObj.nama_skpd}
									</span>
									<span className='text-muted-foreground mt-1 text-xs'>
										Role: <strong className='text-foreground'>{item.userObj.nama_role}</strong> (ID SKPD:{' '}
										{item.userObj.id_skpd})
									</span>
								</Button>
							))}
						</div>
					</div>
				) : (
					<form onSubmit={authType === 'ri' ? handleLoginRi : handlePreLoginPeta} className='space-y-4'>
						{/* ID Daerah Field */}
						<Field>
							<FieldLabel htmlFor='idDaerah' className='flex items-center gap-1.5 text-xs font-semibold'>
								<BuildingIcon className='text-muted-foreground size-3.5' />
								<span>ID Daerah</span>
							</FieldLabel>
							<Input
								id='idDaerah'
								type='number'
								className='w-full'
								value={idDaerah}
								onChange={(e) => setIdDaerah(Number(e.target.value))}
								required
							/>
						</Field>

						{/* Username / NIP Field */}
						<Field>
							<FieldLabel htmlFor='username' className='flex items-center gap-1.5 text-xs font-semibold'>
								<UserIcon className='text-muted-foreground size-3.5' />
								<span>{authType === 'peta' ? 'NIP / Username' : 'Username'}</span>
							</FieldLabel>
							<Input
								id='username'
								type='text'
								className='w-full'
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								placeholder={authType === 'peta' ? 'Masukkan NIP Pegawai' : 'Username SIPD RI'}
								required
							/>
						</Field>

						{/* Password Field */}
						<Field>
							<FieldLabel htmlFor='password' className='flex items-center gap-1.5 text-xs font-semibold'>
								<KeyRoundIcon className='text-muted-foreground size-3.5' />
								<span>Password</span>
							</FieldLabel>
							<div className='relative flex items-center'>
								<Input
									id='password'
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
									className='text-muted-foreground hover:text-foreground absolute right-2.5 cursor-pointer'
									title={showPassword ? 'Sembunyikan Password' : 'Tampilkan Password'}
								>
									{showPassword ? <EyeOffIcon className='size-4' /> : <EyeIcon className='size-4' />}
								</Button>
							</div>
						</Field>

						{/* Captcha Field (PETA) */}
						{authType === 'peta' && (
							<Field className='space-y-2'>
								<FieldLabel htmlFor='captchaSol' className='text-xs font-semibold'>
									Otentikasi Captcha
								</FieldLabel>
								<div className='flex items-center gap-2'>
									<div className='border-border bg-background flex h-10 min-w-44 items-center justify-between gap-2 rounded-lg border p-1.5'>
										{captchaImg ? (
											<img
												src={captchaImg}
												alt='Captcha'
												className='border-border/50 h-7 rounded-md border bg-white object-contain'
											/>
										) : (
											<span className='text-muted-foreground px-2 text-xs'>Memuat Captcha...</span>
										)}
										<Button
											type='button'
											variant='ghost'
											size='icon-xs'
											onClick={fetchCaptcha}
											className='text-muted-foreground hover:text-foreground shrink-0 cursor-pointer'
											title='Refresh Captcha'
										>
											<RefreshCwIcon className='size-3.5' />
										</Button>
									</div>
									<Input
										id='captchaSol'
										type='text'
										className='h-10 flex-1'
										value={captchaSol}
										onChange={(e) => setCaptchaSol(e.target.value)}
										placeholder='Jawaban Captcha'
										required
									/>
								</div>
							</Field>
						)}

						{/* Action Buttons */}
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
								className='min-w-24 cursor-pointer text-xs'
							>
								{isLoading ? 'Memproses...' : `Login ${authType === 'peta' ? 'PETA' : 'RI'}`}
							</Button>
						</div>
					</form>
				)}
			</DialogPopup>
		</Dialog>
	);
};
