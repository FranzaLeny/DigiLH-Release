'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { roleOptions } from '../../auth-access';
import { QUERY_KEYS } from '../../constants';
import {
	type InputUserCreateSchema,
	type OutputUserCreateSchema,
	UserCreateSchema
} from '../../schema';
import { authClient, getDefaultUserValues } from '../../service';

export const UserCreateForm = ({ onClose }: { onClose?: () => void }) => {
	const { back } = useRouter();

	const {
		handleSubmit,
		control,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUserCreateSchema, unknown, OutputUserCreateSchema>({
		resolver: zodResolver(UserCreateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultUserValues()
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();
	const hadleClose = () => {
		resetFormEmpty(reset);
		onClose ? onClose() : back();
	};

	const onSubmit = async (values: OutputUserCreateSchema) => {
		await authClient.admin
			.createUser({ ...values, role: values.role })
			.then(async (res) => {
				if (res.error) {
					toast.error('Gagal', { description: res.error.message });
				} else {
					resetFormEmpty(reset);
					await invalidateQueries(QUERY_KEYS.userList());
					toast.success('Berhasil', { description: 'User berhasil dibuat' });
					hadleClose();
				}
			})
			.catch(() => {
				toast.error('Ops!', { description: 'Terjadi kesalahan saat membuat user' });
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form
				className='flex grow flex-col gap-3 overflow-y-auto px-6 py-2'
				id='formCreateUser'
				onSubmit={handleSubmit(onSubmit)}
			>
				<FormTextField
					autoComplete='off'
					autoFocus
					control={control}
					fieldName='name'
					label='Nama'
					required
				/>
				<FormTextField
					autoComplete='off'
					control={control}
					fieldName='email'
					label='Email'
					required
					type='email'
				/>
				<FormTextField
					autoComplete='off'
					control={control}
					fieldName='password'
					label='Password'
					required
					type='password'
				/>
				<FormSelectField
					control={control}
					fieldName='role'
					items={roleOptions}
					label='Role'
					multiple
					required
				/>
				<FormTextField control={control} fieldName='displayUsername' label='Username Tampilan' />
				<FormTextField autoComplete='off' control={control} fieldName='username' label='Username' />
			</form>
			<div className='flex items-center justify-end gap-2 px-6 pt-4 pb-6'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateUser' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
