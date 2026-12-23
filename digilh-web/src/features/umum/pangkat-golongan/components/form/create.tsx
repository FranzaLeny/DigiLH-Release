'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	PangkatGolonganCreateSchema
} from '../../schema';
import { createPangkatGolongan } from '../../service';
import type { PangkatGolonganCreateInput } from '../../types';

type CreateFormProps = { onClose?: () => void };

export const CreateForm = ({ onClose }: CreateFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		reset,
		setError,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(PangkatGolonganCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_DEFAULT_VALUES
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		await createPangkatGolongan(data)
			.then(() => {
				resetFormEmpty(reset);
				invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Data berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof PangkatGolonganCreateInput)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data pangkat golongan'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreatePangkat' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField control={control} fieldName='pangkat' label='Pangkat' />
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='golongan'
					label='Golongan'
					required
				/>
				<FormTextField className='@lg:min-w-3xs' control={control} fieldName='ruang' label='Ruang' />
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kode'
					label='Kode'
					name='kode_pangkat_golongan'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					name='keterangan_pangkat_golongan'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreatePangkat' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
