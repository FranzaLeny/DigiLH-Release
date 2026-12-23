'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema,
	TahapanCreateSchema,
	TahapanUpdateSchema
} from '../../schema';
import { createTahapan, getDefaultTahapanValues, updateTahapan } from '../../service';
import type { Tahapan } from '../../types';

type TahapanFormProps = { data?: Tahapan; isEdit?: boolean; onClose?: () => void };

export const TahapanForm = ({ data, isEdit: propIsEdit, onClose }: TahapanFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = propIsEdit ?? !!data;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({
		resolver: zodResolver(isEdit ? TahapanUpdateSchema : TahapanCreateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultTahapanValues(data)
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputCreateSchema | OutputUpdateSchema) => {
		const action =
			isEdit && data?.id
				? updateTahapan(data.id, formData as OutputUpdateSchema)
				: createTahapan(formData as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				toast.success('Berhasil', {
					description: `Data tahapan berhasil di${isEdit ? 'perbarui' : 'tambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof (InputCreateSchema & InputUpdateSchema), { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formTahapan' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='namaTahap'
					label='Nama Tahap'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='statusTahap'
					label='Status Tahap'
					placeholder='Contoh: Aktif, Draft, dll'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tipeTahap'
					label='Tipe Tahap'
					placeholder='Contoh: Murni, Perubahan'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formTahapan' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
