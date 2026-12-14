'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormDateField } from '@/shared/components/field/date';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { FieldGroup } from '@/shared/components/ui/shadcn/field';
import { useFormDraft } from '@/shared/hooks/use-form-draft';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { zodResolver } from '@/shared/utils/zod';
import {
	INITIAL_DEFAULT_VALUES,
	JENIS_PEMOHON_OPTIONS,
	PATHNAME,
	QUERY_KEYS
} from '../../constants';
import {
	type InputCreateSchema,
	LabPermohonanCreateSchema,
	type OutputCreateSchema
} from '../../schema';
import { createLabPermohonan, updateLabPermohonan } from '../../service';
import type { LabPermohonanDetail } from '../../types';
import { LokasiTitikPantauField } from '../common/lokasi-titik-pantau-field';
import { ParameterBiayaTable } from '../common/parameter-biaya-table';

type PermohonanUpsertFormProps = {
	defaultValues?: LabPermohonanDetail;
	canCreate?: boolean;
	canUpdate?: boolean;
	isReadonly?: boolean;
	isLoading?: boolean;
	onClose?: () => void;
};

export const UpsertForm = ({
	defaultValues,
	canCreate = false,
	canUpdate = false,
	isReadonly = false,
	isLoading = false,
	onClose
}: PermohonanUpsertFormProps) => {
	const router = useRouter();
	const { invalidateQueries } = useReactQuery();
	const isEdit = Boolean(defaultValues?.id);
	const disabled = isReadonly || !(canCreate || canUpdate);

	const {
		control,
		handleSubmit,
		setError,
		setValue,
		reset,
		watch,
		formState: { isSubmitting, errors, isDirty }
	} = useForm<InputCreateSchema>({
		resolver: zodResolver(LabPermohonanCreateSchema),
		mode: 'onChange',
		defaultValues: defaultValues
			? {
					jenis: String(defaultValues.jenis),
					tanggal: defaultValues.tanggal,
					namaPemohon: defaultValues.namaPemohon,
					kontakPemohon: defaultValues.kontakPemohon,
					alamatPemohon: defaultValues.alamatPemohon ?? '',
					titikPantauId: defaultValues.titikPantauId ?? null,
					namaLokasi: defaultValues.namaLokasi,
					alamatLokasi: defaultValues.alamatLokasi,
					latitude: defaultValues.latitude ?? null,
					longitude: defaultValues.longitude ?? null,
					catatan: defaultValues.catatan ?? '',
					parameter: (defaultValues.parameter || []).map((item) => ({
						parameterId: item.parameterId,
						metodeId: item.metodeId,
						namaParameter: item.namaParameter,
						satuan: item.satuan,
						metode: item.metode,
						biaya: String(item.biaya),
						dasarHukumBiaya: item.dasarHukumBiaya ?? null
					}))
				}
			: INITIAL_DEFAULT_VALUES
	});

	const { clearDraft } = useFormDraft<InputCreateSchema>({
		storageKey: 'draft_lab_permohonan_create',
		isDirty,
		values: watch(),
		reset: (val) => reset(val),
		enabled: !isEdit
	});

	useEffect(() => {
		if (defaultValues) {
			reset({
				jenis: String(defaultValues.jenis),
				tanggal: defaultValues.tanggal,
				namaPemohon: defaultValues.namaPemohon,
				kontakPemohon: defaultValues.kontakPemohon,
				alamatPemohon: defaultValues.alamatPemohon ?? '',
				titikPantauId: defaultValues.titikPantauId ?? null,
				namaLokasi: defaultValues.namaLokasi,
				alamatLokasi: defaultValues.alamatLokasi,
				latitude: defaultValues.latitude ?? null,
				longitude: defaultValues.longitude ?? null,
				catatan: defaultValues.catatan ?? '',
				parameter: (defaultValues.parameter || []).map((item) => ({
					parameterId: item.parameterId,
					metodeId: item.metodeId,
					namaParameter: item.namaParameter,
					satuan: item.satuan,
					metode: item.metode,
					biaya: String(item.biaya),
					dasarHukumBiaya: item.dasarHukumBiaya ?? null
				}))
			});
		}
	}, [defaultValues, reset]);

	const handleClose = () => {
		clearDraft();
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	const onSubmit: SubmitHandler<InputCreateSchema> = async (data) => {
		const payload: OutputCreateSchema = {
			...data,
			titikPantauId: data.titikPantauId || null,
			alamatPemohon: data.alamatPemohon?.trim() || null,
			latitude: data.latitude?.trim() || null,
			longitude: data.longitude?.trim() || null,
			catatan: data.catatan?.trim() || null
		};

		const action =
			isEdit && defaultValues?.id
				? () => updateLabPermohonan(defaultValues.id, payload)
				: () => createLabPermohonan(payload);

		await action()
			.then(async () => {
				clearDraft();
				await invalidateQueries(QUERY_KEYS.all);
				toast.success('Berhasil', {
					description: `Berhasil ${isEdit ? 'memperbarui' : 'menambahkan'} permohonan uji laboratorium.`
				});
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof InputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isLoading || isSubmitting} />
			<form
				className='form-content *:min-w-full'
				id='upsert-permohonan-uji'
				onSubmit={handleSubmit(onSubmit)}
			>
				{/* Bagian 1: Data Pemohon */}
				<div className='bg-card space-y-4 rounded-lg border p-4'>
					<h3 className='text-sm font-semibold'>1. Identitas Pemohon & Pendaftaran</h3>
					<FieldGroup className='grid grid-cols-1 gap-4 md:grid-cols-2'>
						<FormDateField
							control={control}
							disabled={disabled}
							fieldName='tanggal'
							label='Tanggal Permohonan'
							required
						/>

						<FormSelectField
							control={control}
							disabled={disabled}
							fieldName='jenis'
							items={JENIS_PEMOHON_OPTIONS}
							label='Jenis Pemohon'
							required
						/>

						<FormTextField
							control={control}
							disabled={disabled}
							fieldName='namaPemohon'
							label='Nama Lengkap Pemohon'
							placeholder='Nama penanggung jawab permohonan'
							required
						/>

						<FormTextField
							control={control}
							disabled={disabled}
							fieldName='kontakPemohon'
							label='Kontak Pemohon (No. HP / WA / Email)'
							placeholder='Contoh: 081234567890 / info@perusahaan.com'
							required
						/>

						<FormTextField
							className='md:col-span-2'
							control={control}
							disabled={disabled}
							fieldName='alamatPemohon'
							label='Alamat Pemohon (Opsional)'
							placeholder='Alamat domisili atau instansi pemohon'
						/>
					</FieldGroup>
				</div>

				{/* Bagian 2: Lokasi Pengambilan Sampel & Titik Pantau */}
				<LokasiTitikPantauField control={control} disabled={disabled} setValue={setValue} />

				{/* Bagian 3: Parameter Uji & Rincian Biaya */}
				<ParameterBiayaTable
					control={control}
					disabled={disabled}
					errorMessage={errors.parameter?.message}
					setValue={setValue}
				/>

				{/* Bagian 4: Catatan */}
				<div className='bg-card space-y-4 rounded-lg border p-4'>
					<h3 className='text-sm font-semibold'>3. Catatan Khusus</h3>
					<FieldGroup className='grid grid-cols-1 gap-4'>
						<FormTextareaField
							control={control}
							disabled={disabled}
							fieldName='catatan'
							label='Catatan Lapangan / Keterangan Khusus (Opsional)'
							placeholder='Catatan kondisi sampel, wadah, pengawetan, atau perlakuan khusus...'
							rows={2}
						/>
					</FieldGroup>
				</div>
			</form>
			<div className='flex justify-end gap-2'>
				<Button
					disabled={isLoading || isSubmitting}
					onClick={handleClose}
					type='button'
					variant='outline'
				>
					{disabled ? 'Kembali' : 'Batal'}
				</Button>
				{!disabled && (
					<Button disabled={isLoading || isSubmitting} form='upsert-permohonan-uji' type='submit'>
						{isEdit ? 'Simpan Perubahan' : 'Buat Permohonan'}
					</Button>
				)}
			</div>
		</>
	);
};

// Aliases
export const PermohonanUpsertForm = UpsertForm;
