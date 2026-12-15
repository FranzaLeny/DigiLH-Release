'use client';

import { AlertCircleIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { FieldGroup } from '@/shared/components/ui/shadcn/field';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { zodResolver } from '@/shared/utils/zod';
import {
	type InputUpdatePasswordSchema,
	type OutputUpdatePasswordSchema,
	UpdatePasswordSchema
} from '../../schema';
import { changePassword } from '../../service';

type UpdatePasswordFormProps = { onSuccess?: () => void | Promise<void>; embedded?: boolean };

export const UpdatePasswordForm = ({ onSuccess, embedded = false }: UpdatePasswordFormProps) => {
	const {
		handleSubmit,
		control,
		formState: { isSubmitting, errors, isValid },
		reset
	} = useForm<InputUpdatePasswordSchema, unknown, OutputUpdatePasswordSchema>({
		resolver: zodResolver(UpdatePasswordSchema),
		mode: 'onTouched'
	});

	const onSubmit = async (data: OutputUpdatePasswordSchema) => {
		try {
			await changePassword(
				{
					currentPassword: data.currentPassword,
					newPassword: data.newPassword,
					revokeOtherSessions: true
				},
				{
					onSuccess: async () => {
						reset();
						toast.success('Kata sandi berhasil diubah');
						await onSuccess?.();
					},
					onError: (ctx) => {
						toast.error('Gagal mengubah kata sandi', {
							description: ctx.error?.message || 'Terjadi Kesalahan saat mengubah kata sandi'
						});
					}
				}
			);
		} catch {
			toast.error('Terjadi Kesalahan saat mengubah kata sandi');
		}
	};

	const formContent = (
		<form onSubmit={handleSubmit(onSubmit)}>
			<FieldGroup>
				<FormTextField
					autoFocus
					control={control}
					fieldName='newPassword'
					label='Kata Sandi Baru'
					name='new_password'
					required
					type='password'
				/>
				<FormTextField
					control={control}
					fieldName='confirmPassword'
					label='Konfirmasi Kata Sandi Baru'
					name='confirm_password'
					required
					type='password'
				/>
				<FormTextField
					control={control}
					fieldName='currentPassword'
					label='Kata Sandi Saat Ini'
					name='current_password'
					required
					type='password'
				/>
				{errors?.root?.message && (
					<Alert variant='destructive'>
						<AlertCircleIcon />
						<AlertTitle>Terjadi Kesalahan</AlertTitle>
						<AlertDescription>
							<ul className='list-inside list-disc text-sm'>
								{errors?.root?.message?.split('||')?.map((error) => (
									<li key={error}>{error}</li>
								))}
							</ul>
						</AlertDescription>
					</Alert>
				)}
				<Button className='ml-auto' disabled={isSubmitting || !isValid} type='submit'>
					{isSubmitting && <Spinner />}
					Simpan Perubahan
				</Button>
			</FieldGroup>
		</form>
	);

	if (embedded) {
		return (
			<>
				<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
				{formContent}
			</>
		);
	}

	return (
		<Card className='relative w-full gap-4 lg:w-1/2'>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<CardHeader>
				<CardTitle>Ubah Kata Sandi</CardTitle>
			</CardHeader>
			<CardContent>{formContent}</CardContent>
		</Card>
	);
};
