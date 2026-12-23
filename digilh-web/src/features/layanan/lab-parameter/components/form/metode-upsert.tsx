'use client';

import { FlaskConicalIcon, TagIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_METODE_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputMetodeCreateSchema,
	type InputMetodeUpdateSchema,
	LabMetodeCreateSchema,
	LabMetodeUpdateSchema,
	type OutputMetodeCreateSchema,
	type OutputMetodeUpdateSchema
} from '../../schema';
import { createLabMetodeParameter, updateLabMetodeParameter } from '../../service';
import type { LabMetodeParameterCreateInput, LabParameterDetail } from '../../types';

type MetodeFormProps = {
	isEdit?: boolean;
	id?: string;
	parameter: LabParameterDetail;
	data?: Partial<LabMetodeParameterCreateInput>;
	onClose?: () => void;
};

export const MetodeUpsertForm = ({ isEdit, id, parameter, data, onClose }: MetodeFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? LabMetodeUpdateSchema : LabMetodeCreateSchema;
	const values = isEdit && data ? data : INITIAL_DEFAULT_METODE_VALUES;

	const methods = useForm<
		InputMetodeCreateSchema | InputMetodeUpdateSchema,
		unknown,
		OutputMetodeCreateSchema | OutputMetodeUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', values });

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

	const onSubmit = async (payload: OutputMetodeCreateSchema | OutputMetodeUpdateSchema) => {
		const action =
			isEdit && id
				? updateLabMetodeParameter(parameter.id, id, payload as OutputMetodeUpdateSchema)
				: createLabMetodeParameter(parameter.id, payload as OutputMetodeCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: QUERY_KEYS.list() });
				toast.success('Berhasil', {
					description: `Metode analisis berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof typeof payload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formLabMetode' onSubmit={handleSubmit(onSubmit)}>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={FlaskConicalIcon}
					label='Parameter Pengujian'
					value={parameter.namaParameter}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={TagIcon}
					label='Satuan Parameter'
					value={parameter.satuan}
				/>

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='namaMetode'
					label='Nama Metode Analisis'
					placeholder='Contoh: Titrimetri Winkler / Spektrofotometri'
					required
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='biaya'
					label='Biaya / Tarif Retribusi (Rp)'
					placeholder='Contoh: 50000'
					required
					type='number'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='dasarHukumBiaya'
					label='Dasar Hukum Biaya'
					placeholder='Contoh: Perda No. 1 Tahun 2024 (Opsional)'
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='instruksiKerjaDokumenId'
					label='ID Dokumen Instruksi Kerja (IK)'
					placeholder='Opsional: UUID dokumen SOP/IK'
				/>

				<FormTextareaField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					placeholder='Keterangan tambahan terkait metode analisis...'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formLabMetode' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
