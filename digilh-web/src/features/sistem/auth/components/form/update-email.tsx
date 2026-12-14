'use client';

import { AlertCircleIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/shared/components/ui/shadcn/card';
import { FieldGroup } from '@/shared/components/ui/shadcn/field';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { zodResolver } from '@/shared/utils/zod';
import { useSessionContext } from '../../providers/session-provider';
import {
	type InputUpdateEmailSchema,
	type InputVerifyEmailSchema,
	type OutputUpdateEmailSchema,
	type OutputVerifyEmailSchema,
	UpdateEmailSchema,
	VerifyEmailSchema
} from '../../schema';
import { emailOtp } from '../../service';

export const UpdateEmailForm = () => {
	const { user, refetch } = useSessionContext();
	const [step, setStep] = useState<'request' | 'verify'>('request');
	const [requestedEmail, setRequestedEmail] = useState('');

	const requestForm = useForm<InputUpdateEmailSchema, unknown, OutputUpdateEmailSchema>({
		resolver: zodResolver(UpdateEmailSchema),
		mode: 'onTouched'
	});

	const verifyForm = useForm<InputVerifyEmailSchema, unknown, OutputVerifyEmailSchema>({
		resolver: zodResolver(VerifyEmailSchema),
		mode: 'onTouched',
		defaultValues: { newEmail: '', otp: '' }
	});

	useEffect(() => {
		if (user?.email && !user.emailVerified) {
			requestForm.reset({ newEmail: user.email });
		}
	}, [user, requestForm.reset]);

	const handleRequestChange = async (data: OutputUpdateEmailSchema) => {
		try {
			await emailOtp.requestEmailChange(
				{ newEmail: data.newEmail },
				{
					onSuccess: () => {
						setRequestedEmail(data.newEmail);
						verifyForm.setValue('newEmail', data.newEmail);
						verifyForm.setValue('otp', '');
						setStep('verify');
						toast.success('OTP Terkirim', {
							description: `Kode OTP dikirim ke ${data.newEmail}. Cek inbox atau spam.`
						});
					},
					onError: (ctx) => {
						toast.error('Gagal meminta perubahan email', {
							description: ctx.error?.message || 'Terjadi kesalahan saat memproses data'
						});
					}
				}
			);
		} catch {
			toast.error('Gagal meminta perubahan email', {
				description: 'Terjadi kesalahan saat menghubungkan ke server'
			});
		}
	};

	const handleVerify = async (data: OutputVerifyEmailSchema) => {
		try {
			await emailOtp.changeEmail(
				{ newEmail: data.newEmail, otp: data.otp },
				{
					onSuccess: () => {
						refetch();
						toast.success('Email berhasil diubah');
						setStep('request');
						setRequestedEmail('');
						requestForm.reset();
						verifyForm.reset();
					},
					onError: (ctx) => {
						toast.error('Gagal memverifikasi email', {
							description: ctx.error?.message || 'OTP salah atau kedaluwarsa'
						});
					}
				}
			);
		} catch {
			toast.error('Gagal memverifikasi email', {
				description: 'Terjadi kesalahan saat menghubungkan ke server'
			});
		}
	};

	const isSubmitting = requestForm.formState.isSubmitting || verifyForm.formState.isSubmitting;

	return (
		<div className='flex'>
			<Card className='relative w-full gap-4'>
				<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
				<CardHeader>
					<CardTitle>{!user?.emailVerified ? 'Verifikasi Email' : 'Ubah Email'}</CardTitle>
					<CardDescription>
						{!user?.emailVerified && <Alert variant='destructive'>Email belum terverifikasi</Alert>}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{step === 'request' ? (
						<form onSubmit={requestForm.handleSubmit(handleRequestChange)}>
							<FieldGroup>
								<FormTextField
									autoFocus
									control={requestForm.control}
									fieldName='newEmail'
									label={!user?.emailVerified ? 'Email / Email Baru' : 'Email Baru'}
									required
									type='email'
								/>
								{requestForm.formState.errors?.root?.message && (
									<Alert variant='destructive'>
										<AlertCircleIcon />
										<AlertTitle>Terjadi Kesalahan</AlertTitle>
										<AlertDescription>
											<p>{requestForm.formState.errors?.root?.message}</p>
										</AlertDescription>
									</Alert>
								)}
								<Button
									className='ml-auto'
									disabled={requestForm.formState.isSubmitting || !requestForm.formState.isValid}
									type='submit'
								>
									{requestForm.formState.isSubmitting && <Spinner />}
									Kirim OTP
								</Button>
							</FieldGroup>
						</form>
					) : (
						<form onSubmit={verifyForm.handleSubmit(handleVerify)}>
							<FieldGroup>
								<p className='text-muted-foreground text-sm'>
									Kode OTP dikirim ke: <strong>{requestedEmail}</strong>. Silakan periksa kotak masuk atau
									spam.
								</p>
								<FormTextField
									autoFocus
									control={verifyForm.control}
									fieldName='otp'
									label='Masukkan 6 digit OTP'
									maxLength={6}
									required
								/>
								{verifyForm.formState.errors?.root?.message && (
									<Alert variant='destructive'>
										<AlertCircleIcon />
										<AlertTitle>Terjadi Kesalahan</AlertTitle>
										<AlertDescription>
											<p>{verifyForm.formState.errors?.root?.message}</p>
										</AlertDescription>
									</Alert>
								)}
								<div className='flex justify-end gap-2'>
									<Button
										disabled={verifyForm.formState.isSubmitting}
										onClick={() => setStep('request')}
										type='button'
										variant='outline'
									>
										Kembali
									</Button>
									<Button
										disabled={verifyForm.formState.isSubmitting || !verifyForm.formState.isValid}
										type='submit'
									>
										{verifyForm.formState.isSubmitting && <Spinner />}
										Verifikasi & Simpan
									</Button>
								</div>
							</FieldGroup>
						</form>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
