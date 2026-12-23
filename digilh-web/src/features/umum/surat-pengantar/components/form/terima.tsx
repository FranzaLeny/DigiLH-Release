'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { QUERY_KEYS as SURAT_KELUAR_QUERY_KEYS } from '@/features/umum/surat-keluar/constants';
import { FormDateField } from '@/shared/components/field/date';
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
	type InputTerimaSchema,
	type OutputTerimaSchema,
	SuratPengantarTerimaSchema
} from '../../schema';
import { recordSuratPengantarTerima } from '../../service';
import type { SuratPengantar } from '../../types';

type TerimaFormProps = { onClose?: () => void; data: SuratPengantar };
const queryKey = QUERY_KEYS.all;

export const TerimaForm = ({ onClose, data }: TerimaFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isValid }
	} = useForm<InputTerimaSchema, unknown, OutputTerimaSchema>({
		resolver: zodResolver(SuratPengantarTerimaSchema),
		mode: 'onTouched',
		defaultValues: {
			tanggalTerima: data.tanggalTerima || new Date().toISOString().slice(0, 10),
			namaPenerima: data.namaPenerima || '',
			jabatanPenerima: data.jabatanPenerima ?? null,
			nipPenerima: data.nipPenerima ?? null,
			kontakPenerima: data.kontakPenerima ?? null,
			catatanTerima: data.catatanTerima ?? null
		}
	});

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (input: OutputTerimaSchema) => {
		const payload: OutputTerimaSchema = {
			tanggalTerima: input.tanggalTerima,
			namaPenerima: input.namaPenerima.trim(),
			jabatanPenerima: input.jabatanPenerima?.trim() ? input.jabatanPenerima.trim() : null,
			nipPenerima: input.nipPenerima?.trim() ? input.nipPenerima.trim() : null,
			kontakPenerima: input.kontakPenerima?.trim() ? input.kontakPenerima.trim() : null,
			catatanTerima: input.catatanTerima?.trim() ? input.catatanTerima.trim() : null
		};
		await recordSuratPengantarTerima(data.id, payload)
			.then(async () => {
				await Promise.all([
					invalidateQueries(queryKey, { removeQuery: data.id }),
					invalidateQueries(
						SURAT_KELUAR_QUERY_KEYS.all,
						data.suratKeluarId ? { removeQuery: data.suratKeluarId } : undefined
					)
				]);
				toast.success('Berhasil', { description: 'Tanda terima surat pengantar berhasil dicatat' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputTerimaSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mencatat tanda terima'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formTerimaSuratPengantar' onSubmit={handleSubmit(onSubmit)}>
				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggalTerima'
					label='Tanggal Diterima'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='namaPenerima'
					label='Nama Lengkap Penerima'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='jabatanPenerima'
					label='Jabatan Penerima'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nipPenerima'
					label='NIP Penerima (Opsional)'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kontakPenerima'
					label='No. Telepon Penerima (Opsional)'
				/>
				<FormTextareaField
					control={control}
					fieldName='catatanTerima'
					label='Catatan Penerimaan (Opsional)'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!isValid || isSubmitting} form='formTerimaSuratPengantar' type='submit'>
					Simpan Tanda Terima
				</Button>
			</div>
		</>
	);
};
