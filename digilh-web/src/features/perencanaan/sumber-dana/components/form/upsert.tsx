'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BooleanField } from '@/shared/components/field/boolean';
import { FormNumberField } from '@/shared/components/field/number';
import { FormTahunField } from '@/shared/components/field/tahun';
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
	SumberDanaCreateSchema,
	SumberDanaUpdateSchema
} from '../../schema';
import { createSumberDana, updateSumberDana } from '../../service';
import type { SumberDana } from '../../types';

type SumberDanaFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<SumberDana>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: SumberDanaFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? SumberDanaUpdateSchema : SumberDanaCreateSchema;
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
				? updateSumberDana(id, payload as OutputUpdateSchema)
				: createSumberDana(payload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', {
					description: `Data Sumber Dana berhasil ${isEdit ? 'diubah' : 'ditambahkan'}`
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

	const [setInput, setKabKota, setProv] = watch(['setInput', 'setKabKota', 'setProv']);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formSumberDana' onSubmit={handleSubmit(onSubmit)}>
				<FormTahunField control={control} fieldName='tahun' label='Tahun' multiple required />

				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='kodeDana'
					label='Kode Dana'
					required
				/>
				<FormTextField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					fieldName='namaDana'
					label='Nama Dana'
					required
				/>

				<FormNumberField control={control} fieldName='level' label='Level' required />

				<div className='mt-2 flex flex-col gap-2'>
					<div className='text-sm font-medium'>Pengaturan Dana</div>
					<div className='flex flex-row flex-wrap justify-around gap-4 *:min-w-fit'>
						<BooleanField
							label='Bisa Diinput'
							name='setInput'
							onChange={(val) =>
								setValue('setInput', val ? 1 : 0, { shouldDirty: true, shouldValidate: true })
							}
							value={setInput === 1}
						/>
						<BooleanField
							label='Untuk Kab/Kota'
							name='setKabKota'
							onChange={(val) =>
								setValue('setKabKota', val ? 1 : 0, { shouldDirty: true, shouldValidate: true })
							}
							value={setKabKota === 1}
						/>
						<BooleanField
							label='Untuk Provinsi'
							name='setProv'
							onChange={(val) =>
								setValue('setProv', val ? 1 : 0, { shouldDirty: true, shouldValidate: true })
							}
							value={setProv === 1}
						/>
					</div>
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formSumberDana' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
