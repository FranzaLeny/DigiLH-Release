'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormNumberField } from '@/shared/components/field/number';
import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, PATHNAME, QUERY_KEYS } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	RkaSubGiatUpdateSchema
} from '../../schema';
import { updateRkaSubGiat } from '../../service';
import type { RkaSubGiat } from '../../types';

type RkaSubGiatFormProps = { initialData?: RkaSubGiat; id?: string; onClose?: () => void };

export const RkaSubGiatForm = ({ initialData, id, onClose }: RkaSubGiatFormProps) => {
	const { back, push } = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(id && initialData);

	const handleClose = () => (onClose ? onClose() : isEdit ? back() : push(PATHNAME));

	const methods = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(RkaSubGiatUpdateSchema),
		mode: 'onTouched',
		defaultValues: isEdit ? { ...initialData } : { ...INITIAL_DEFAULT_VALUES }
	});

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = methods;

	const canSubmit = isEdit && isDirty && isValid && !isSubmitting;

	const onSubmit = async (formData: OutputUpdateSchema) => {
		if (!id) return;

		await updateRkaSubGiat(id, formData)
			.then(async () => {
				reset();
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				toast.success('Berhasil', { description: 'Data Sub Kegiatan berhasil diperbarui' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof typeof formData)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key as keyof InputUpdateSchema, { message, type: 'value' });
				});
			});
	};

	if (!isEdit) {
		return (
			<div className='space-y-4'>
				<Alert>
					<AlertDescription>
						Penambahan RKA Sub Kegiatan hanya dilakukan melalui sinkronisasi SIPD. Halaman ini hanya
						mendukung perubahan data Sub Kegiatan yang sudah ada.
					</AlertDescription>
				</Alert>
				<div className='form-actions'>
					<Button onClick={handleClose} type='button' variant='outline'>
						Kembali
					</Button>
				</div>
			</div>
		);
	}

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formRkaSubGiat' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					control={control}
					fieldName='kodeSubGiat'
					label='Kode Sub Kegiatan'
					placeholder='Contoh: 1.01.01.2.01.01'
					required
				/>
				<FormTextField
					control={control}
					fieldName='namaSubGiat'
					label='Nama Sub Kegiatan'
					placeholder='Contoh: Penyediaan Gaji dan Tunjangan ASN'
					required
				/>

				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='pagu'
					label='Pagu (Rp)'
					placeholder='0'
					required
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='paguMurni'
					label='Pagu Murni (Rp)'
					placeholder='0'
				/>

				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='waktuAwal'
					label='Bulan Awal'
					placeholder='1'
					required
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='waktuAkhir'
					label='Bulan Akhir'
					placeholder='12'
					required
				/>

				<FormTextField
					control={control}
					fieldName='outputTeks'
					label='Output Teks'
					placeholder='Contoh: Terlaksananya penyediaan gaji...'
				/>

				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='paguIndikatif'
					label='Pagu Indikatif'
					placeholder='0'
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='paguNDepan'
					label='Pagu N+1'
					placeholder='0'
				/>
			</form>
			<div className='form-actions'>
				<Button
					disabled={isSubmitting}
					onClick={() => handleClose()}
					type='button'
					variant='destructive'
				>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formRkaSubGiat' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
