'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormNumberField } from '@/shared/components/field/number';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { revalidateKinerja } from '../../actions';
import { QUERY_KEYS, STATUS_COLOR_OPTIONS } from '../../constants';
import { type InputUpdateSchema, KinerjaUpdateSchema, type OutputUpdateSchema } from '../../schema';
import { updateKinerja } from '../../service';
import type { Kinerja } from '../../types';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: Kinerja };

export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(KinerjaUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			kode: data.kode,
			judul: data.judul,
			deskripsi: data.deskripsi,
			nilai: data.nilai,
			nilaiNumerik:
				typeof data.nilaiNumerik === 'number'
					? data.nilaiNumerik
					: data.nilaiNumerik
						? Number(data.nilaiNumerik)
						: null,
			satuan: data.satuan,
			statusLabel: data.statusLabel,
			statusColor: data.statusColor,
			targetNilai: data.targetNilai,
			periode: data.periode,
			sumberData: data.sumberData,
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
		await updateKinerja(data.id, input)
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				await revalidateKinerja().catch(() => {});
				toast.success('Berhasil', { description: 'Indikator kinerja berhasil diubah' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof InputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data indikator kinerja'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditKinerja' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					control={control}
					fieldName='kode'
					label='Kode Indikator'
					placeholder='Contoh: iklh, ika, iku, sampah-terkelola'
					required
				/>
				<FormTextField
					control={control}
					fieldName='judul'
					label='Judul Indikator'
					placeholder='Contoh: Indeks Kualitas Lingkungan Hidup (IKLH)'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi'
					placeholder='Uraian indikator dan pencapaiannya...'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nilai'
					label='Nilai / Skor'
					placeholder='Contoh: 72.45 atau 64.2%'
					required
				/>
				<FormNumberField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nilaiNumerik'
					label='Nilai Numerik (untuk Bar Persentase)'
					placeholder='Contoh: 72.45'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='satuan'
					label='Satuan'
					placeholder='Contoh: Poin, %, Terkelola'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='statusLabel'
					label='Label Status'
					placeholder='Contoh: Baik, Sedang, Sangat Baik, Meningkat'
					required
				/>
				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='statusColor'
					items={STATUS_COLOR_OPTIONS}
					label='Warna Status'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='targetNilai'
					label='Target Nilai'
					placeholder='Contoh: Target 2025: 70%'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='periode'
					label='Periode / Keterangan Waktu'
					placeholder='Contoh: Data Resmi DLH Lembata 2025'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='sumberData'
					label='Sumber Data'
					placeholder='Contoh: DLH Lembata'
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
				<Button disabled={!canSubmit} form='formEditKinerja' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
