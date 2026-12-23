'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BooleanField } from '@/shared/components/field/boolean';
import { FormNumberField } from '@/shared/components/field/number';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS, TIPE_STANDAR_HARGA } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema,
	StandarHargaCreateSchema,
	StandarHargaUpdateSchema
} from '../../schema';
import { createStandarHarga, updateStandarHarga } from '../../service';
import type { StandarHarga } from '../../types';

type StandarHargaFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<StandarHarga>;
	onClose?: () => void;
};

const TIPE_OPTIONS = TIPE_STANDAR_HARGA.map((item, idx) => ({ label: item, value: idx + 1 }));

export const UpsertForm = ({ isEdit, id, data, onClose }: StandarHargaFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? StandarHargaUpdateSchema : StandarHargaCreateSchema;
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
		watch,
		setValue,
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
				? updateStandarHarga(id, payload as OutputUpdateSchema)
				: createStandarHarga(payload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', {
					description: `Data Standar Harga berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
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

	const watchIsPdn = watch('isPdn');

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formStandarHarga' onSubmit={handleSubmit(onSubmit)}>
				<FormTahunField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='tahun'
					label='Tahun'
					required
				/>
				<FormSelectField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='kelompok'
					items={TIPE_OPTIONS}
					label='Kelompok'
					onValueChange={(val) => {
						setValue('tipeStandarHarga', val?.label, { shouldValidate: true, shouldDirty: true });
					}}
					required
					type='number'
				/>

				<FormTextField
					control={control}
					fieldName='kodeKelStandarHarga'
					label='Kode Kelompok'
					required
				/>
				<FormTextField
					control={control}
					fieldName='namaKelStandarHarga'
					label='Nama Kelompok'
					required
				/>

				<FormTextField
					control={control}
					fieldName='kodeStandarHarga'
					label='Kode Standar Harga'
					required
				/>
				<FormTextField
					control={control}
					fieldName='namaStandarHarga'
					label='Nama Standar Harga'
					required
				/>

				<FormTextField control={control} fieldName='tipeStandarHarga' label='Tipe' required />
				<FormTextField control={control} fieldName='satuan' label='Satuan' required />

				<FormNumberField control={control} fieldName='harga' label='Harga' required />
				<BooleanField
					className='min-w-fit'
					label='Produk Dalam Negeri (PDN)?'
					name='isPdn'
					onChange={(val) => setValue('isPdn', val ? 1 : 0, { shouldValidate: true, shouldDirty: true })}
					value={watchIsPdn === 1}
				/>
				{watchIsPdn === 1 && (
					<FormNumberField control={control} fieldName='nilaiTkdn' label='Nilai TKDN (%)' />
				)}

				<FormTextareaField control={control} fieldName='spek' label='Spesifikasi' />
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formStandarHarga' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
