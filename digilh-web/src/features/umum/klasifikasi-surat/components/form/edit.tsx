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
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	SuratKlasifikasiUpdateSchema
} from '../../schema';
import { updateSuratKlasifikasi } from '../../service';
import type { SuratKlasifikasi } from '../../types';
import { FormKlasifikasiField } from '../common/field-klasifikasi';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: SuratKlasifikasi };
export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const isCoreLocked = data.status >= STATUS.ACTIVE;

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(SuratKlasifikasiUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			kode: data.kode,
			nama: data.nama,
			keterangan: data.keterangan ?? null,
			pertimbangan: data.pertimbangan ?? null,
			kodefikasi: data.kodefikasi ?? null,
			parentId: data.parentId ?? null,
			kategori: data.kategori?.length ? data.kategori : ['SURAT-KELUAR']
		}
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

	const onSubmit = async (input: OutputUpdateSchema) => {
		const nextKategori = input.kategori?.length ? input.kategori : ['SURAT-KELUAR' as const];
		const payload: OutputUpdateSchema = isCoreLocked
			? { kategori: nextKategori }
			: {
					kode: input.kode,
					nama: input.nama,
					keterangan: input.keterangan ?? null,
					pertimbangan: input.pertimbangan ?? null,
					kodefikasi: input.kodefikasi ?? null,
					parentId: input.parentId ?? null,
					kategori: nextKategori
				};

		await updateSuratKlasifikasi(data.id, payload)
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				toast.success('Data berhasil diubah');
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data surat klasifikasi'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditSuratKlasifikasi' onSubmit={handleSubmit(onSubmit)}>
				{isCoreLocked && (
					<div className='border-border bg-muted/30 text-muted-foreground min-w-full rounded-lg border px-3 py-2 text-xs'>
						Data klasifikasi berstatus <strong>Aktif</strong>. Field inti dikunci dan hanya kategori
						penggunaan yang dapat diperbarui.
					</div>
				)}
				<FormKlasifikasiField
					control={control}
					defaultValue={data.parent}
					disabled={isCoreLocked}
					fieldName='parentId'
					label='Kelompok'
					name='id_klasifikasi_surat'
				/>
				<FormTextField
					autoFocus={!isCoreLocked}
					className='@lg:min-w-3xs'
					control={control}
					disabled={isCoreLocked}
					fieldName='kode'
					label='Kode'
					name='kode_klasifikasi_surat'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					disabled={isCoreLocked}
					fieldName='nama'
					label='Nama'
					name='nama_klasifikasi'
					required
				/>
				<FormTextareaField
					control={control}
					disabled={isCoreLocked}
					fieldName='keterangan'
					label='Keterangan'
					name='keterangan_klasifikasi_surat'
				/>
				<FormTextareaField
					control={control}
					disabled={isCoreLocked}
					fieldName='pertimbangan'
					label='Pertimbangan'
				/>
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
				<Button disabled={!canSubmit} form='formEditSuratKlasifikasi' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
