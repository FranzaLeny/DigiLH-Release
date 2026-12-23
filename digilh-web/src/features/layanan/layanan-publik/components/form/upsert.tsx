'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormNumberField } from '@/shared/components/field/number';
import { FormSortableCardListField } from '@/shared/components/field/sortable-card-list';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/shadcn/popover';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { revalidateLayananPublik } from '../../actions';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type InputUpdateSchema,
	LayananPublikCreateSchema,
	LayananPublikUpdateSchema,
	type OutputCreateSchema,
	type OutputUpdateSchema
} from '../../schema';
import { createLayananPublik, updateLayananPublik } from '../../service';
import type { LayananPublikRow } from '../../types';
import { LayananPublikCardPreview } from '../common/card-preview';

type UpsertFormProps = {
	isEdit?: boolean;
	id?: string;
	data?: Partial<LayananPublikRow>;
	onClose?: () => void;
};

export const UpsertForm = ({ isEdit, id, data, onClose }: UpsertFormProps) => {
	const { back } = useRouter();
	const { invalidateQueries } = useReactQuery();

	const schema = isEdit ? LayananPublikUpdateSchema : LayananPublikCreateSchema;
	const defaultValues =
		isEdit && data
			? {
					...INITIAL_DEFAULT_VALUES,
					...data,
					persyaratan: data.persyaratan || [],
					prosedur: data.prosedur || []
				}
			: INITIAL_DEFAULT_VALUES;

	const {
		handleSubmit,
		control,
		watch,
		setError,
		reset,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<
		InputCreateSchema | InputUpdateSchema,
		unknown,
		OutputCreateSchema | OutputUpdateSchema
	>({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues });

	const watchedValues = watch();

	const canSubmit = (isEdit ? isDirty : isValid) && !isSubmitting;

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (payload: OutputCreateSchema | OutputUpdateSchema) => {
		const action =
			isEdit && id
				? updateLayananPublik(id, payload as OutputUpdateSchema)
				: createLayananPublik(payload as OutputCreateSchema);

		await action
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(QUERY_KEYS.all, { removeQuery: id });
				revalidateLayananPublik().catch(() => {});
				toast.success('Berhasil', {
					description: `Data layanan publik berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof typeof payload)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menyimpan data layanan publik'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formLayananPublik' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					control={control}
					fieldName='nama'
					label='Nama Layanan Publik'
					placeholder='Contoh: Rekomendasi Persetujuan Lingkungan (AMDAL, UKL-UPL, SPPL)'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi Layanan'
					placeholder='Uraikan ruang lingkup dan penjelasan standar pelayanan...'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='sasaran'
					label='Sasaran Pemohon'
					placeholder='Contoh: Pelaku Usaha, Instansi, Yayasan, Masyarakat Umum'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='waktuProses'
					label='Estimasi Waktu Proses'
					placeholder='Contoh: 5 – 14 Hari Kerja'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='actionLabel'
					label='Label Tombol Aksi'
					placeholder='Contoh: Lihat Syarat & Alur Layanan'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='url'
					label='URL Portal Online / Tautan Layanan'
					placeholder='https://... (Kosongkan jika hanya menampilkan modal info)'
				/>
				<FormTextField
					control={control}
					fieldName='kontak'
					label='Lokasi Meja Layanan / Kontak Resmi'
					placeholder='Contoh: Loket PTSP DLH Lembata • Kontak: 081234567890'
				/>
				<FormSortableCardListField
					addButtonText='Tambah Persyaratan'
					className='min-w-full'
					control={control}
					description='Daftar berkas atau dokumen persyaratan yang wajib dipenuhi oleh pemohon'
					emptyMessage='Belum ada daftar persyaratan dokumen'
					fieldName='persyaratan'
					itemTitle='Persyaratan Dokumen'
					label='Persyaratan Dokumen & Berkas'
					placeholder='Contoh: Formulir permohonan bermaterai cukup...'
				/>
				<FormSortableCardListField
					addButtonText='Tambah Tahapan'
					className='min-w-full'
					control={control}
					description='Urutan alur atau tahapan pengajuan layanan dari awal hingga selesai'
					emptyMessage='Belum ada tahapan alur prosedur'
					fieldName='prosedur'
					itemTitle='Tahapan Alur'
					label='Tahapan & Alur Pengajuan'
					placeholder='Contoh: Pemohon mengajukan berkas persyaratan ke loket...'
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
				<Popover>
					<PopoverTrigger render={<Button variant='outline' />} type='button'>
						Preview
					</PopoverTrigger>
					<PopoverContent className='w-sm min-w-sm'>
						<LayananPublikCardPreview data={watchedValues as Partial<LayananPublikRow>} />
					</PopoverContent>
				</Popover>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>

				<Button disabled={!canSubmit} form='formLayananPublik' type='submit'>
					{isEdit ? 'Simpan Perubahan' : 'Tambah Layanan'}
				</Button>
			</div>
		</>
	);
};
