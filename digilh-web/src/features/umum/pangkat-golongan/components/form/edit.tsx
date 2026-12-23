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
import { QUERY_KEYS } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	PangkatGolonganUpdateSchema
} from '../../schema';
import { updatePangkatGolongan } from '../../service';
import type { PangkatGolongan } from '../../types';

type EditFormProps = { data: PangkatGolongan; onClose?: () => void };

export const EditForm = ({ data, onClose }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(PangkatGolonganUpdateSchema),
		mode: 'onTouched',
		defaultValues: data
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputUpdateSchema) => {
		await updatePangkatGolongan(data.kode, formData)
			.then(() => {
				invalidateQueries(QUERY_KEYS.all, { removeQuery: data.kode });
				toast.success('Berhasil', { description: 'Data berhasil diubah' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof InputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Opps!!', { description: description || 'Terjadi kesalahan saat mengubah data' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditPangkat' onSubmit={handleSubmit(onSubmit)}>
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
				<Button disabled={!canSubmit} form='formEditPangkat' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
