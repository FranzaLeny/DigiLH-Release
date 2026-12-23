'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormNumberField } from '@/shared/components/field/number';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_KATEGORI_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputKategoriCreateSchema,
	KategoriDokumenCreateSchema,
	type OutputKategoriCreateSchema
} from '../../schema';
import { createKategoriDokumen } from '../../service';

type KategoriCreateFormProps = { onClose?: () => void };

export const KategoriCreateForm = ({ onClose }: KategoriCreateFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputKategoriCreateSchema, unknown, OutputKategoriCreateSchema>({
		resolver: zodResolver(KategoriDokumenCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_KATEGORI_DEFAULT_VALUES
	});

	const canSubmit = isDirty && isValid && !isSubmitting;
	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputKategoriCreateSchema) => {
		await createKategoriDokumen(data)
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.kategori());
				await invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', { description: 'Kategori dokumen berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof InputKategoriCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah kategori dokumen'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateKategoriDokumen' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nama'
					label='Nama Kategori'
					name='nama'
					placeholder='Contoh: Laporan Tahunan'
					required
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='urutan'
					label='Urutan Tampil'
					name='urutan'
					placeholder='0'
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi Kategori'
					name='deskripsi'
					placeholder='Deskripsi singkat kategori dokumen'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={!canSubmit} form='formCreateKategoriDokumen' type='submit'>
					Simpan
				</Button>
				<Button onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
			</div>
		</>
	);
};
