'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { revalidateDokumenPublik } from '../../actions';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	DokumenPublikCreateSchema,
	type InputCreateSchema,
	type OutputCreateSchema
} from '../../schema';
import { createDokumenPublik } from '../../service';
import type { DokumenPublikCreateInput } from '../../types';
import { FormKategoriDokumenField } from '../common/kategori-select';

type CreateFormProps = { onClose?: () => void };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose }: CreateFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(DokumenPublikCreateSchema),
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
		await createDokumenPublik(data)
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(queryKey);
				await revalidateDokumenPublik().catch(() => {});
				toast.success('Berhasil', { description: 'Dokumen publik berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof DokumenPublikCreateInput)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah dokumen publik'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting} />
			<form className='form-content' id='formCreateDokumenPublik' onSubmit={handleSubmit(onSubmit)}>
				<FormKategoriDokumenField
					control={control}
					fieldName='kategoriId'
					label='Kategori Dokumen'
					name='kategoriId'
					required
				/>
				<FormTextField
					autoFocus
					className='@lg:min-w-3xs'
					control={control}
					fieldName='judul'
					label='Judul Dokumen'
					name='judul'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nomorDokumen'
					label='Nomor Dokumen'
					name='nomorDokumen'
					placeholder='Contoh: Perda No. 4 Tahun 2021'
				/>
				<FormTahunField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tahun'
					label='Tahun Dokumen'
					name='tahun'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='fileUrl'
					label='URL Berkas / Dokumen'
					name='fileUrl'
					placeholder='https://...'
					required
				/>
				<div className='grid grid-cols-1 gap-4 @md:grid-cols-2'>
					<FormTextField
						control={control}
						fieldName='fileTipe'
						label='Tipe File'
						name='fileTipe'
						placeholder='pdf'
					/>
					<FormTextField
						control={control}
						fieldName='fileUkuran'
						label='Ukuran File'
						name='fileUkuran'
						placeholder='Contoh: 1.8 MB'
						required
					/>
				</div>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi Dokumen'
					name='deskripsi'
				/>
				<FormBooleanField
					control={control}
					fieldName='apakahUnggulan'
					label='Dokumen Unggulan'
					name='apakahUnggulan'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={!canSubmit} form='formCreateDokumenPublik' type='submit'>
					Simpan
				</Button>
				<Button onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
			</div>
		</>
	);
};
