'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { resetFormEmpty } from '@/shared/utils/form';
import { getDirtyValues } from '@/shared/utils/object';
import { zodResolver } from '@/shared/utils/zod';
import { roleOptions } from '../../auth-access';
import { QUERY_KEYS } from '../../constants';
import {
	type InputUserUpdateSchema,
	type OutputUserUpdateSchema,
	UserUpdateSchema
} from '../../schema';
import { authClient, getDefaultUserValues } from '../../service';
import type { AuthUser } from '../../types';

export const UserEditForm = ({ onClose, data }: { onClose?: () => void; data: AuthUser }) => {
	const { back } = useRouter();

	const {
		handleSubmit,
		control,
		reset,
		formState: { isSubmitting, dirtyFields, isDirty, isValid }
	} = useForm<InputUserUpdateSchema, unknown, OutputUserUpdateSchema>({
		resolver: zodResolver(UserUpdateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultUserValues(data)
	});

	const canSubmit = isDirty && isValid && !isSubmitting;
	const { invalidateQueries } = useReactQuery();
	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (values: OutputUserUpdateSchema) => {
		const payload = getDirtyValues({ dirtyFields, values });
		await authClient.admin
			.updateUser({ userId: data.id, data: payload })
			.then(async (res) => {
				if (res.error) {
					toast.error('Gagal', { description: res.error.message });
				} else {
					await invalidateQueries(QUERY_KEYS.userList(), { removeQuery: data.id });
					toast.success('Berhasil', { description: 'User berhasil diubah' });
					hadleClose();
				}
			})
			.catch(() => {
				toast.error('Ops!', { description: 'Terjadi kesalahan saat mengubah user' });
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form
				className='flex grow flex-col gap-3 overflow-y-auto px-6 py-2'
				id='formEditUser'
				onSubmit={handleSubmit(onSubmit)}
			>
				<FormTextField control={control} fieldName='email' label='Email' required type='email' />
				<FormSelectField
					control={control}
					fieldName='role'
					items={roleOptions}
					label='Role'
					multiple
					required
				/>
				<FormTextField control={control} fieldName='username' label='Username' />
				<FormTextField control={control} fieldName='displayUsername' label='Username Tampilan' />
				<FormBooleanField
					control={control}
					fieldName='emailVerified'
					label='Status Verifikasi Email'
					titles={['Sudah Verifikasi', 'Belum Verifikasi']}
				/>
			</form>
			<div className='flex items-center justify-end gap-2 px-6 pt-4 pb-6'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditUser' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
