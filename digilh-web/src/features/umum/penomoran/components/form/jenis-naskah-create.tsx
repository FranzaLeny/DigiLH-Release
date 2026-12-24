'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormCheckboxField } from '@/shared/components/field/checkbox';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_JENIS_NASKAH_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import type { InputJenisNaskahCreateSchema } from '../../schema';
import { JenisNaskahCreateSchema, type OutputJenisNaskahCreateSchema } from '../../schema';
import { createJenisNaskah } from '../../service';

type JenisNaskahCreateFormProps = { onClose?: () => void };

export const JenisNaskahCreateForm = ({ onClose }: JenisNaskahCreateFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputJenisNaskahCreateSchema, unknown, OutputJenisNaskahCreateSchema>({
		resolver: zodResolver(JenisNaskahCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_JENIS_NASKAH_DEFAULT_VALUES
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (values: OutputJenisNaskahCreateSchema) => {
		const payload: OutputJenisNaskahCreateSchema = {
			nama: values.nama,
			kode: values.kode?.trim() ? values.kode.trim() : null,
			isTerpusat: Boolean(values.isTerpusat),
			deskripsi: values.deskripsi?.trim() ? values.deskripsi.trim() : null
		};
		await createJenisNaskah(payload)
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.jenisNaskahList());
				toast.success('Berhasil', { description: 'Jenis naskah berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputJenisNaskahCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah jenis naskah'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateJenisNaskah' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					control={control}
					fieldName='nama'
					label='Nama Jenis Naskah'
					placeholder='Contoh: Surat Tugas, Surat Keluar, Laporan Hasil Uji'
					required
				/>
				<FormTextField
					control={control}
					fieldName='kode'
					label='Kode Jenis Naskah'
					placeholder='Contoh: ST, SPD, LHU (opsional)'
				/>
				<FormCheckboxField
					control={control}
					description='Aktifkan bila penomoran jenis naskah ini dikelola terpusat'
					fieldName='isTerpusat'
					label='Penomoran Terpusat'
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi'
					placeholder='Deskripsi singkat (opsional)'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateJenisNaskah' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
