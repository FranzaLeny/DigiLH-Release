'use client';

import { PlusIcon, TrashIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type Path, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTahunField } from '@/shared/components/field/tahun';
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
	TapdCreateSchema,
	TapdUpdateSchema
} from '../../schema';
import { createTapd, getDefaultTapdValues, updateTapd } from '../../service';
import type { TapdDetail } from '../../types';

type TapdFormProps = { data?: Partial<TapdDetail>; onClose?: () => void };

export const TapdForm = ({ data, onClose }: TapdFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = !!data?.id;

	const methods = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({
		resolver: zodResolver(isEdit ? TapdUpdateSchema : TapdCreateSchema),
		mode: 'onTouched',
		defaultValues: getDefaultTapdValues(data)
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const { fields, append, remove } = useFieldArray({ control, name: 'anggota' });

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputCreateSchema | OutputUpdateSchema) => {
		const action = data?.id
			? updateTapd(data.id, formData as OutputUpdateSchema)
			: createTapd(formData as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: data?.id });
				toast.success('Berhasil', {
					description: `Data TAPD berhasil di${isEdit ? 'perbarui' : 'tambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as Path<InputCreateSchema | InputUpdateSchema>, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formTapd' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField control={control} fieldName='nama' label='Nama TAPD' required />
				<FormTahunField control={control} fieldName='tahun' label='Tahun Anggaran' />

				<div className='col-span-full space-y-4 pt-4'>
					<div className='flex items-center justify-between border-b pb-2'>
						<h3 className='text-sm font-semibold'>Daftar Anggota TAPD</h3>
					</div>

					{fields.length === 0 && (
						<div className='text-muted-foreground py-4 text-center text-sm'>
							Belum ada anggota. Tambahkan minimal 1 anggota.
						</div>
					)}

					<div className='space-y-4'>
						{fields.map((field, index) => (
							<div className='bg-card/50 flex flex-col gap-3 rounded-lg border p-4' key={field.id}>
								<div className='flex items-center justify-between border-b pb-2'>
									<h3 className='text-sm font-semibold'>Anggota TAPD {index + 1}</h3>
									{fields.length > 1 && (
										<Button onClick={() => remove(index)} size='icon' type='button' variant='destructive'>
											<TrashIcon className='h-4 w-4' />
										</Button>
									)}
								</div>
								<FormTextField
									control={control}
									fieldName={`anggota.${index}.nama` as Path<InputCreateSchema | InputUpdateSchema>}
									label={`Nama Lengkap (TAPD ${index + 1})`}
									required
								/>
								<FormTextField
									control={control}
									fieldName={`anggota.${index}.nip` as Path<InputCreateSchema | InputUpdateSchema>}
									label={`NIP (TAPD ${index + 1})`}
									required
								/>

								<FormTextField
									control={control}
									fieldName={`anggota.${index}.jabatan` as Path<InputCreateSchema | InputUpdateSchema>}
									label={`Jabatan (TAPD ${index + 1})`}
									required
								/>
							</div>
						))}
					</div>
					<Button
						className='w-full'
						onClick={() => append({ nip: '', nama: '', jabatan: '' })}
						size='sm'
						type='button'
						variant='outline'
					>
						<PlusIcon className='mr-1 h-4 w-4' />
						Tambah Anggota
					</Button>
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formTapd' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
