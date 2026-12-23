'use client';

import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { KATEGORI_PENOMORAN_OPTIONS } from '@/features/umum/penomoran/constants';
import type { PenomoranKategori } from '@/features/umum/penomoran/types';
import { CheckboxField } from '@/shared/components/field/checkbox';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	SuratKlasifikasiCreateSchema
} from '../../schema';
import { createSuratKlasifikasi } from '../../service';
import type { SuratKlasifikasiCreateInput } from '../../types';
import { FormKlasifikasiField } from '../common/field-klasifikasi';

type CreateFormProps = { onClose?: () => void };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose }: CreateFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		setValue,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(SuratKlasifikasiCreateSchema),
		mode: 'onTouched',
		defaultValues: INITIAL_DEFAULT_VALUES
	});

	const kategori = useWatch({ control, name: 'kategori' }) ?? [];

	const handleToggleKategori = (value: PenomoranKategori, checked: boolean) => {
		const next = checked
			? kategori.includes(value)
				? kategori
				: [...kategori, value]
			: kategori.filter((item) => item !== value);
		setValue('kategori', next, { shouldDirty: true, shouldValidate: true });
	};

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		await createSuratKlasifikasi(data)
			.then(async () => {
				resetFormEmpty(reset);
				await invalidateQueries(queryKey);
				toast.success('Berhasil', { description: 'Data berhasil ditambahkan' });
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof SuratKlasifikasiCreateInput)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data surat klasifikasi'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSuratKlasifikasi' onSubmit={handleSubmit(onSubmit)}>
				<FormKlasifikasiField
					control={control}
					fieldName='parentId'
					label='Kelompok'
					name='id_klasifikasi_surat'
				/>
				<FormTextField
					autoFocus
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kode'
					label='Kode'
					name='kode_klasifikasi_surat'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='nama'
					label='Nama Klasifikasi'
					name='nama_klasifikasi'
					required
				/>
				<FormTextareaField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					name='keterangan_klasifikasi_surat'
				/>
				<FormTextareaField control={control} fieldName='pertimbangan' label='Pertimbangan' />
				<div className='border-border bg-muted/20 flex min-w-full flex-col gap-3 rounded-lg border p-3'>
					<span className='text-foreground text-xs font-semibold'>Kategori Penggunaan Klasifikasi</span>
					<div className='flex flex-wrap gap-6'>
						{KATEGORI_PENOMORAN_OPTIONS.map((opt) => (
							<CheckboxField
								checked={kategori.includes(opt.value)}
								disabled={isSubmitting}
								key={opt.value}
								label={opt.label}
								onCheckedChange={(checked) => handleToggleKategori(opt.value, Boolean(checked))}
							/>
						))}
					</div>
				</div>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateSuratKlasifikasi' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
