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
import { QUERY_KEYS } from '../../constants';
import {
	DokumenPublikUpdateSchema,
	type InputUpdateSchema,
	type OutputUpdateSchema
} from '../../schema';
import { updateDokumenPublik } from '../../service';
import type { DokumenPublikDetail } from '../../types';
import { FormKategoriDokumenField } from '../common/kategori-select';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: DokumenPublikDetail };

export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(DokumenPublikUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			kategoriId: data.kategoriId,
			judul: data.judul,
			nomorDokumen: data.nomorDokumen || '',
			tahun: data.tahun,
			deskripsi: data.deskripsi || '',
			fileUrl: data.fileUrl,
			fileTipe: data.fileTipe || '',
			fileUkuran: data.fileUkuran || '',
			fileSizeBytes: data.fileSizeBytes,
			apakahUnggulan: data.apakahUnggulan
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (input: OutputUpdateSchema) => {
		const { tahun, ...rest } = input;
		await updateDokumenPublik(data.id, {
			...rest,
			...(tahun !== undefined ? { tahun: String(tahun) } : {})
		})
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				await revalidateDokumenPublik().catch(() => {});
				toast.success('Data berhasil diubah');
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data dokumen publik'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form
				className='@container grid grow grid-cols-1 gap-4 overflow-y-auto px-3 py-2 md:px-6 @md:grid-cols-2'
				id='formEditDokumenPublik'
				onSubmit={handleSubmit(onSubmit)}
			>
				<FormKategoriDokumenField
					className='col-span-full'
					control={control}
					fieldName='kategoriId'
					label='Kategori Dokumen'
					name='kategoriId'
					required
				/>
				<FormTextareaField
					autoFocus
					className='col-span-full'
					control={control}
					fieldName='judul'
					label='Judul Dokumen'
					name='judul'
					required
				/>
				<FormTextField
					control={control}
					fieldName='nomorDokumen'
					label='Nomor Dokumen'
					name='nomorDokumen'
					placeholder='Contoh: Perda No. 4 Tahun 2021'
				/>
				<FormTahunField
					control={control}
					fieldName='tahun'
					label='Tahun Dokumen'
					name='tahun'
					required
				/>
				<FormTextField
					className='col-span-full'
					control={control}
					fieldName='fileUrl'
					label='URL Berkas / Dokumen'
					name='fileUrl'
					placeholder='https://...'
					required
				/>
				<FormTextField
					control={control}
					fieldName='fileTipe'
					label='Tipe File (Opsional)'
					name='fileTipe'
					placeholder='Kosongkan jika link eksternal (mis. pdf)'
				/>
				<FormTextField
					control={control}
					fieldName='fileUkuran'
					label='Ukuran File (Opsional)'
					name='fileUkuran'
					placeholder='Kosongkan jika tidak diketahui (mis. 1.8 MB)'
				/>
				<FormTextareaField
					className='col-span-full'
					control={control}
					fieldName='deskripsi'
					label='Deskripsi Dokumen'
					name='deskripsi'
				/>
				<FormBooleanField
					className='col-span-full'
					control={control}
					fieldName='apakahUnggulan'
					label='Dokumen Unggulan'
					name='apakahUnggulan'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={!canSubmit} form='formEditDokumenPublik' type='submit'>
					Simpan Perubahan
				</Button>
				<Button onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
			</div>
		</>
	);
};
