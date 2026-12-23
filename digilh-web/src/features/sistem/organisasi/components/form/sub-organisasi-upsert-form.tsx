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
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { revalidateOrganisasi } from '../../actions';
import { QUERY_KEYS } from '../../constants';
import { SubOrganisasiCreateSchema, type SubOrganisasiCreateSchemaInput } from '../../schema';
import { createSubOrganisasi, updateSubOrganisasi } from '../../service';
import type { SubOrganisasiRow } from '../../types';

type SubOrganisasiUpsertFormProps = { data?: SubOrganisasiRow; onClose?: () => void };

export const SubOrganisasiUpsertForm = ({ data, onClose }: SubOrganisasiUpsertFormProps) => {
	const { back } = useRouter();
	const isEdit = Boolean(data?.id);

	const {
		handleSubmit,
		control,
		setError,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<SubOrganisasiCreateSchemaInput>({
		resolver: zodResolver(SubOrganisasiCreateSchema),
		mode: 'onTouched',

		defaultValues: {
			nama: data?.nama || '',
			tugas: data?.tugas || '',
			fungsi: data?.fungsi || [],
			namaKepala: data?.namaKepala || '',
			imageUrl: data?.imageUrl || '',
			urutan: data?.urutan ?? 0
		}
	});

	const { invalidateQueries } = useReactQuery();

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (input: SubOrganisasiCreateSchemaInput) => {
		const payload: SubOrganisasiCreateSchemaInput = {
			...input,
			fungsi: input.fungsi ?? [],
			urutan: input.urutan ?? undefined
		};
		const actionPromise =
			isEdit && data?.id ? updateSubOrganisasi(data.id, payload) : createSubOrganisasi(payload);

		await actionPromise
			.then(async () => {
				await invalidateQueries(QUERY_KEYS.all);
				await revalidateOrganisasi().catch(() => {});
				toast.success('Berhasil', {
					description: isEdit
						? 'Data sub-organisasi berhasil diubah'
						: 'Sub-organisasi baru berhasil ditambahkan'
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(input) as (keyof SubOrganisasiCreateSchemaInput)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description:
						description || `Terjadi kesalahan saat ${isEdit ? 'mengubah' : 'menambahkan'} sub-organisasi`
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const canSubmit = (isEdit ? isDirty : isValid) && !isSubmitting;

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formSubOrganisasi' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField
					autoFocus
					control={control}
					fieldName='nama'
					label='Nama Bidang / Sub-Organisasi'
					placeholder='Bidang Tata Lingkungan & Penataan Hukum'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='tugas'
					label='Tugas Pokok Bidang'
					placeholder='Melaksanakan perumusan dan pelaksanaan kebijakan di bidang...'
				/>
				<FormSortableCardListField
					addButtonText='Tambah Rincian Fungsi'
					className='min-w-full'
					control={control}
					description='Daftar poin rincian fungsi (tupoksi) bidang. Anda dapat menyeret (drag) item untuk menyesuaikan urutan.'
					emptyMessage='Belum ada daftar rincian fungsi'
					fieldName='fungsi'
					itemTitle='Poin Rincian Fungsi'
					label='Rincian Fungsi Bidang'
					placeholder='Contoh: Pelaksanaan inventarisasi data dan informasi lingkungan hidup...'
				/>
				<div className='grid gap-4 sm:grid-cols-2'>
					<FormTextField
						control={control}
						fieldName='namaKepala'
						label='Nama Kepala Bidang / Pejabat'
						placeholder='Nama Pejabat, S.T., M.Si.'
					/>
					<FormNumberField control={control} fieldName='urutan' label='Nomor Urutan Tampilan' min={0} />
				</div>
				<FormTextField
					control={control}
					fieldName='imageUrl'
					label='URL Foto / Ilustrasi Bidang'
					placeholder='/images/features/tata-lingkungan.webp'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Batal
				</Button>
				<Button disabled={!canSubmit} form='formSubOrganisasi' type='submit'>
					{isEdit ? 'Simpan Perubahan' : 'Tambah Bidang'}
				</Button>
			</div>
		</>
	);
};
