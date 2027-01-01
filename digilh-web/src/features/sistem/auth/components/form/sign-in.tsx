'use client';

import { AlertCircleIcon, ClockIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormCheckboxField } from '@/shared/components/field/checkbox';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { Button } from '@/shared/components/ui/button';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Field, FieldGroup } from '@/shared/components/ui/shadcn/field';
import { useRateLimitCountdown } from '@/shared/hooks/use-rate-limit-countdown';
import { useTahun } from '@/shared/hooks/use-tahun';
import {
	formatCountdownMmSs,
	formatEstimatedEndTime,
	isRateLimitError,
	parseRetryAfterSeconds,
	type RateLimitErrorLike
} from '@/shared/utils/rate-limit';
import { zodResolver } from '@/shared/utils/zod';
import { type InputSigninSchema, type OutputSigninSchema, SigninSchema } from '../../schema';
import { type ErrorCode, getDefaultSignInValues, signIn } from '../../service';
import { markNewYearCelebrationPending } from '../common/new-year-utils';

const SIGN_IN_RATE_LIMIT_STORAGE_KEY = 'digilh:auth:sign-in-rate-limit-until';

const errorMessages: Partial<Record<ErrorCode, string>> = {
	INVALID_EMAIL_OR_PASSWORD: 'Periksa kembali email dan password Anda.',
	INVALID_USERNAME_OR_PASSWORD: 'Periksa kembali username dan password Anda.',
	TOO_MANY_ATTEMPTS: 'Terlalu banyak percobaan login. Silakan tunggu beberapa saat.'
};

type SignInErrorInput = {
	code?: string;
	response?: Response | null;
	error?: RateLimitErrorLike | null;
};

export const SignInForm = () => {
	const { replace } = useRouter();
	const [loading, setLoading] = useState(false);

	const searchParams = useSearchParams();

	const { tahun, setTahun } = useTahun();

	const {
		handleSubmit,
		control,
		setError,
		clearErrors,
		getValues,
		formState: { isSubmitting, errors, isReady }
	} = useForm<InputSigninSchema, unknown, OutputSigninSchema>({
		defaultValues: getDefaultSignInValues({ tahun }),
		resolver: zodResolver(SigninSchema),
		mode: 'onTouched'
	});

	const { remainingSeconds, isRateLimited, retryUntilMs, startCountdown, clearCountdown } =
		useRateLimitCountdown({
			storageKey: SIGN_IN_RATE_LIMIT_STORAGE_KEY,
			onExpire: () => {
				clearErrors('root');
			}
		});

	const handleSuccess = async () => {
		clearCountdown();
		setTahun(Number(getValues('tahun')));
		markNewYearCelebrationPending();
		toast.success('Berhasil masuk');
		const rawCallbackUrl = searchParams.get('callbackUrl');
		const callbackUrl =
			rawCallbackUrl?.startsWith('/') && !rawCallbackUrl.startsWith('//')
				? rawCallbackUrl
				: '/dashboard';
		replace(callbackUrl);
	};

	const handleError = ({ code, response, error }: SignInErrorInput) => {
		if (isRateLimitError({ response, error })) {
			const retrySeconds = parseRetryAfterSeconds({ response, error });
			startCountdown(retrySeconds);
			const endTime = formatEstimatedEndTime(Date.now() + retrySeconds * 1000);
			const rateLimitMessage = `Terlalu banyak percobaan login. Silakan coba lagi dalam ${formatCountdownMmSs(retrySeconds)} (sekitar pukul ${endTime}).`;
			toast.error(rateLimitMessage);
			clearErrors('root');
			setLoading(false);
			return;
		}

		const resolvedCode = (code ?? error?.code ?? '') as ErrorCode;
		const message = errorMessages[resolvedCode] || error?.message || 'Terjadi kesalahan saat masuk.';
		toast.error(message);
		setError('root', { message, type: 'value' });
		setLoading(false);
	};

	const onSubmit = async (data: OutputSigninSchema) => {
		if (isRateLimited) {
			return;
		}
		setLoading(true);
		clearErrors('root');
		try {
			const { identifier, password } = data;
			const isEmail = identifier.includes('@');
			const callbacks = {
				onSuccess: handleSuccess,
				onError: (c: { response?: Response; error?: RateLimitErrorLike }) => {
					handleError({ code: c.error?.code, response: c.response, error: c.error });
				}
			};

			if (isEmail) {
				await signIn.email({ email: identifier, password, rememberMe: data.rememberMe }, callbacks);
			} else {
				await signIn.username(
					{ username: identifier, password, rememberMe: data.rememberMe },
					callbacks
				);
			}
		} catch {
			handleError({ code: 'UNEXPECTED_ERROR' });
		}
	};

	useEffect(() => {
		return () => {
			setLoading(false);
		};
	}, []);

	const countdownText = formatCountdownMmSs(remainingSeconds);
	const estimatedEndText = retryUntilMs ? formatEstimatedEndTime(retryUntilMs) : null;

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting || loading}>Memproses...</LoadingOverlay>
			<form className='relative' noValidate onSubmit={handleSubmit(onSubmit)}>
				<FieldGroup className='gap-4'>
					<FormTextField
						control={control}
						fieldName='identifier'
						label='Email/NIP'
						name='login_identifier'
						required
					/>
					<FormTextField
						control={control}
						fieldName='password'
						label='Kata Sandi'
						required
						type='password'
					/>
					<FormTahunField control={control} fieldName='tahun' label='Tahun' required />
					<FormCheckboxField control={control} fieldName='rememberMe' label='Ingat Saya' />
					{isRateLimited ? (
						<Alert aria-live='polite' variant='destructive'>
							<ClockIcon />
							<AlertTitle>Terlalu Banyak Percobaan</AlertTitle>
							<AlertDescription>
								<p>
									Coba lagi dalam <span className='font-mono tabular-nums'>{countdownText}</span>
									{estimatedEndText ? ` (sekitar pukul ${estimatedEndText}).` : '.'}
								</p>
							</AlertDescription>
						</Alert>
					) : (
						errors?.root?.message && (
							<Alert variant='destructive'>
								<AlertCircleIcon />
								<AlertTitle>Gagal Masuk</AlertTitle>
								<AlertDescription>
									<p>{errors.root.message}</p>
								</AlertDescription>
							</Alert>
						)
					)}
					<Field className='md:py-4'>
						<Button disabled={!isReady || isSubmitting || loading || isRateLimited} type='submit'>
							{isRateLimited ? `Coba lagi dalam ${countdownText}` : 'Masuk'}
						</Button>
					</Field>
				</FieldGroup>
			</form>
		</>
	);
};
