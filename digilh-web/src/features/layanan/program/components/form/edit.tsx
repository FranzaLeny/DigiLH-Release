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
import { revalidateProgram } from '../../actions';
import { QUERY_KEYS } from '../../constants';
import { type InputUpdateSchema, type OutputUpdateSchema, ProgramUpdateSchema } from '../../schema';
import { updateProgram } from '../../service';
import type { Program } from '../../types';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: Program };

export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(ProgramUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			judul: data.judul,
			kategori: data.kategori,
			highlight: data.highlight,
			ringkasan: data.ringkasan,
			deskripsi: data.deskripsi ?? '',
			gambarSampul: data.gambarSampul,
			targetWilayah: data.targetWilayah ?? '',
			urutan: data.urutan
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
		await updateProgram(data.id, input)
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				await revalidateProgram().catch(() => {});
				toast.success('Berhasil', { description: 'Program unggulan berhasil diubah' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof InputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data program unggulan'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditProgram' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					control={control}
					fieldName='judul'
					label='Judul Program'
					placeholder='Contoh: Tata Kelola Persampahan Mandiri & Sirkular'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kategori'
					label='Kategori Inisiatif'
					placeholder='Contoh: Kebersihan & Sanitasi, Konservasi Alam'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='highlight'
					label='Pencapaian / Highlight'
					placeholder='Contoh: 24 Titik Bank Sampah Aktif'
					required
				/>
				<FormTextField
					control={control}
					fieldName='gambarSampul'
					label='URL Gambar Sampul'
					placeholder='Contoh: /images/landing/program-sampah.webp'
				/>
				<FormTextareaField
					control={control}
					fieldName='ringkasan'
					label='Ringkasan (Kartu Beranda)'
					placeholder='Penjelasan singkat program untuk kartu landing page...'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi Lengkap (Opsional)'
					placeholder='Uraian detail program aksi dan target pencapaian...'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='targetWilayah'
					label='Target Wilayah (Opsional)'
					placeholder='Contoh: Seluruh Lembata, Kecamatan Nubatukan'
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='urutan'
					label='Urutan Tampilan'
					placeholder='0'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditProgram' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
