'use client';

import { AlertCircleIcon, ArrowLeftIcon, CheckCircle2Icon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormInputOTP } from '@/shared/components/field/input-otp';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useTahun } from '@/shared/hooks/use-tahun';
import { zodResolver } from '@/shared/utils/zod';
import {
	type InputRequestOtpSchema,
	type InputResetPasswordSchema,
	type OutputRequestOtpSchema,
	type OutputResetPasswordSchema,
	RequestOtpSchema,
	ResetPasswordSchema
} from '../../schema';
import { type ErrorCode, emailOtp, signIn } from '../../service';

const errorMessages: Partial<Record<ErrorCode, string>> = {
	INVALID_EMAIL_OR_PASSWORD: 'Periksa kembali email dan password Anda.',
	INVALID_USERNAME_OR_PASSWORD: 'Periksa kembali username dan password Anda.',
	TOO_MANY_ATTEMPTS: 'Terlalu banyak percobaan. Silakan minta kode OTP baru.'
};
export const ForgetPasswordForm = () => {
	const { replace } = useRouter();
	const searchParams = useSearchParams();
	const { tahun, setTahun } = useTahun();

	const [step, setStep] = useState<'request' | 'reset'>('request');
	const [email, setEmail] = useState('');
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const requestForm = useForm<InputRequestOtpSchema, unknown, OutputRequestOtpSchema>({
		resolver: zodResolver(RequestOtpSchema),
		defaultValues: { email: '' },
		mode: 'onTouched'
	});

	const resetForm = useForm<InputResetPasswordSchema, unknown, OutputResetPasswordSchema>({
		resolver: zodResolver(ResetPasswordSchema),
		defaultValues: { email: '', otp: '', newPassword: '', confirmPassword: '' },
		mode: 'onTouched'
	});
	const handleError = (code: ErrorCode) => {
		const message = errorMessages[code] || 'Terjadi kesalahan';
		toast.error(message);
		setErrorMessage(message);
	};
	const handleRequestOtp = async (data: OutputRequestOtpSchema) => {
		setErrorMessage(null);
		setSuccessMessage(null);
		try {
			await emailOtp.requestPasswordReset(
				{ email: data.email },
				{
					onSuccess: () => {
						setEmail(data.email);
						setStep('reset');
						setSuccessMessage(
							`Kode OTP berhasil dikirim ke email ${data.email}. Silakan cek kotak masuk/spam.`
						);
						resetForm.reset({ email: data.email, otp: '', newPassword: '', confirmPassword: '' });
					},
					onError: ({ error }) => {
						handleError(error?.code || '');
					}
				}
			);
		} catch {
			handleError('UNEXPECTED_ERROR');
		}
	};
	const handleRessetSuccess = (data: OutputResetPasswordSchema) => {
		toast.success('Kata sandi berhasil diganti! Membuka sesi masuk otomatis...');
		setTahun(tahun);
		signIn
			.email(
				{ email: data.email, password: data.newPassword, rememberMe: false },
				{
					onSuccess: () => {
						toast.success('Berhasil masuk otomatis');
						const rawCallbackUrl = searchParams.get('callbackUrl');
						const callbackUrl =
							rawCallbackUrl?.startsWith('/') && !rawCallbackUrl.startsWith('//')
								? rawCallbackUrl
								: '/dashboard';
						replace(callbackUrl);
					},
					onError: ({ error }) => {
						handleError(error?.code || '');
						replace('/sign-in');
					}
				}
			)
			.catch(() => handleError('UNEXPECTED_ERROR'));
	};

	const handleResetPassword = async (data: OutputResetPasswordSchema) => {
		setErrorMessage(null);
		setSuccessMessage(null);
		try {
			await emailOtp.resetPassword(
				{ email: data.email, otp: data.otp, password: data.newPassword },
				{
					onError: ({ error }) => {
						handleError(error?.code);
						setStep('request');
						resetForm.reset({ email: data.email, otp: '', newPassword: '', confirmPassword: '' });
					},
					onSuccess: () => handleRessetSuccess(data)
				}
			);
		} catch {
			handleError('UNEXPECTED_ERROR');
		}
	};

	const handleBack = () => {
		setStep('request');
		setErrorMessage(null);
		setSuccessMessage(null);
		requestForm.reset({ email });
		resetForm.reset({ email: '', otp: '', newPassword: '', confirmPassword: '' });
	};

	const isSubmitting =
		step === 'request' ? requestForm.formState.isSubmitting : resetForm.formState.isSubmitting;
	const isReady = step === 'request' ? requestForm.formState.isReady : resetForm.formState.isReady;

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>
				{step === 'request' ? 'Mengirim kode OTP...' : 'Memproses setel ulang kata sandi...'}
			</LoadingOverlay>

			{successMessage && (
				<Alert
					className='border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300'
					variant='default'
				>
					<CheckCircle2Icon className='h-4 w-4 text-emerald-600 dark:text-emerald-400' />
					<AlertTitle>Informasi</AlertTitle>
					<AlertDescription className='text-xs'>{successMessage}</AlertDescription>
				</Alert>
			)}

			{errorMessage && (
				<Alert variant='destructive'>
					<AlertCircleIcon className='h-4 w-4' />
					<AlertTitle>Kesalahan</AlertTitle>
					<AlertDescription>{errorMessage}</AlertDescription>
				</Alert>
			)}

			{step === 'request' ? (
				<form
					className='mt-8 flex flex-col justify-around gap-4 px-3 lg:px-4'
					noValidate
					onSubmit={requestForm.handleSubmit(handleRequestOtp)}
				>
					<FormTextField
						control={requestForm.control}
						fieldName='email'
						label='Email'
						placeholder='Masukkan alamat email Anda ...'
						required
						type='email'
					/>

					<Button className='mt-8' disabled={!isReady || isSubmitting} type='submit'>
						Kirim OTP
					</Button>
				</form>
			) : (
				<form
					className='form-content mt-2 p-0 px-3'
					onSubmit={resetForm.handleSubmit(handleResetPassword)}
				>
					<FormInputOTP
						className='mx-auto w-fit min-w-fit flex-none'
						control={resetForm.control}
						fieldName='otp'
						label='OTP (6 Digit)'
						maxLength={6}
						required
					/>
					<FormTextField
						control={resetForm.control}
						fieldName='newPassword'
						label='Kata Sandi Baru'
						required
						type='password'
					/>
					<FormTextField
						control={resetForm.control}
						fieldName='confirmPassword'
						label='Konfirmasi Kata Sandi Baru'
						required
						type='password'
					/>

					<div className='form-actions mt-4 p-0'>
						<Button disabled={isSubmitting} onClick={handleBack} type='button' variant='outline'>
							<ArrowLeftIcon className='h-4 w-4' /> Kembali ke Email
						</Button>
						<Button disabled={!isReady || isSubmitting} type='submit'>
							Ganti Kata Sandi
						</Button>
					</div>
				</form>
			)}
		</>
	);
};
