'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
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
import { QUERY_KEYS } from '../../constants';
import {
	type InputKategoriCreateSchema,
	KategoriBeritaCreateSchema,
	type OutputKategoriCreateSchema
} from '../../schema';
import { createKategoriBerita, updateKategoriBerita } from '../../service';
import type { KategoriBerita } from '../../types';

type KategoriFormProps = { data?: KategoriBerita; onClose?: () => void };

export const KategoriForm = ({ data, onClose }: KategoriFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const [isPending, startTransition] = useTransition();
	const isEdit = !!data?.id;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const { control, handleSubmit, setError, reset } = useForm<
		InputKategoriCreateSchema,
		unknown,
		OutputKategoriCreateSchema
	>({
		resolver: zodResolver(KategoriBeritaCreateSchema),
		defaultValues: {
			nama: data?.nama || '',
			deskripsi: data?.deskripsi || '',
			urutan: data?.urutan ?? 0
		}
	});

	const onSubmit = (formData: OutputKategoriCreateSchema) => {
		startTransition(async () => {
			try {
				if (isEdit && data?.id) {
					await updateKategoriBerita(data.id, formData);
					toast.success('Berhasil', { description: 'Kategori berita berhasil diperbarui' });
				} else {
					await createKategoriBerita(formData);
					toast.success('Berhasil', { description: 'Kategori berita baru berhasil ditambahkan' });
				}

				await invalidateQueries(QUERY_KEYS.kategori());
				handleClose();
			} catch (e) {
				const keys = Object.keys(formData) as (keyof OutputKategoriCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);

				toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });

				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			}
		});
	};

	return (
		<>
			<LoadingOverlay isLoading={isPending} />
			<form
				className='flex flex-col gap-4 overflow-y-auto px-4 py-2 sm:px-6'
				id='kategori-berita-form'
				onSubmit={handleSubmit(onSubmit)}
			>
				<FormTextField
					autoFocus
					control={control}
					disabled={isPending}
					fieldName='nama'
					label='Nama Kategori'
					placeholder='Contoh: Kegiatan Lapangan'
					required
				/>

				<FormTextareaField
					control={control}
					disabled={isPending}
					fieldName='deskripsi'
					label='Deskripsi'
					placeholder='Deskripsi singkat kategori'
					required
				/>

				<FormNumberField
					control={control}
					disabled={isPending}
					fieldName='urutan'
					label='Urutan Tampil'
					placeholder='0'
					required
				/>
			</form>

			<div className='confirm-actions'>
				<Button disabled={isPending} onClick={handleClose} type='button' variant='outline'>
					Batal
				</Button>
				<Button disabled={isPending} form='kategori-berita-form' type='submit'>
					{isEdit ? 'Simpan' : 'Tambah'}
				</Button>
			</div>
		</>
	);
};
