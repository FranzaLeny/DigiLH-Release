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
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema,
	SatuanCreateSchema,
	SatuanUpdateSchema
} from '../../schema';
import { createSatuan, updateSatuan } from '../../service';
import type { SatuanPerencanaan } from '../../types';

type UpsertFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<SatuanPerencanaan>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: UpsertFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? SatuanUpdateSchema : SatuanCreateSchema;
	const values = isEdit && data ? data : INITIAL_DEFAULT_VALUES;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', values: values });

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

	const onSubmit = async (payload: OutputCreateSchema | OutputUpdateSchema) => {
		const action =
			isEdit && id
				? updateSatuan(id, payload as OutputUpdateSchema)
				: createSatuan(payload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', {
					description: `Data satuan berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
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
			<form className='form-content' id='formSatuan' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					control={control}
					fieldName='namaSatuan'
					label='Nama Satuan'
					placeholder='Contoh: Buah, Paket, Liter'
					required
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formSatuan' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
