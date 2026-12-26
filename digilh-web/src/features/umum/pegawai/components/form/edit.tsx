'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormPangkatField } from '@/features/umum/pangkat-golongan/components/common/field-pangkat';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormBooleanField } from '@/shared/components/field/boolean';
import { FormDateField } from '@/shared/components/field/date';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { parseNip } from '@/shared/utils/nip';
import { zodResolver } from '@/shared/utils/zod';
import {
	ITEMS_JENIS_ESELON,
	ITEMS_JENIS_KELAMIN,
	ITEMS_JENIS_PEGAWAI,
	QUERY_KEYS
} from '../../constants';
import { type InputUpdateSchema, type OutputUpdateSchema, PegawaiUpdateSchema } from '../../schema';
import { updatePegawai } from '../../service';
import type { Pegawai } from '../../types';

type EditFormProps = { data: Pegawai; onClose?: () => void };

export const EditForm = ({ data, onClose }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setValue,
		setError,
		watch,
		reset,
		formState: { isSubmitting, isValid, isDirty, dirtyFields }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(PegawaiUpdateSchema),
		mode: 'onTouched',
		defaultValues: data
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();
	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (formData: OutputUpdateSchema) => {
		await updatePegawai(data.id, formData)
			.then(() => {
				invalidateQueries(QUERY_KEYS.all, { removeQuery: data.id });
				toast.success('Berhasil', { description: 'Data berhasil diubah' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(formData) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data pegawai'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const nip = watch('nip');
	const jenisPegawai = watch('jenisPegawai');
	const namaTanpaGelar = watch('namaTanpaGelar')?.trim();
	const gelarDepan = watch('gelarDepan')?.trim();
	const gelarBelakang = watch('gelarBelakang')?.trim();

	// biome-ignore lint/correctness/useExhaustiveDependencies: <setValue>
	useEffect(() => {
		if (!dirtyFields.gelarDepan && !dirtyFields.namaTanpaGelar && !dirtyFields.gelarBelakang) return;
		const nama =
			`${gelarDepan ? `${gelarDepan} ` : ''}${namaTanpaGelar || ''}${gelarBelakang ? `, ${gelarBelakang}` : ''}`.trim();
		setValue('nama', nama);
	}, [gelarDepan, namaTanpaGelar, gelarBelakang]);

	useEffect(() => {
		if (nip && (jenisPegawai === 'PNS' || jenisPegawai === 'PPPK')) {
			const isPns = jenisPegawai === 'PNS';
			const info = parseNip(nip, isPns);
			if (info.tanggalLahir) setValue('tanggalLahir', info.tanggalLahir, { shouldValidate: true });
			if (info.jenisKelamin) setValue('jenisKelamin', info.jenisKelamin, { shouldValidate: true });
			const tanggalAsn = watch('tanggalAsn')?.trim();
			if (info.tanggalAsn && !tanggalAsn)
				setValue('tanggalAsn', info.tanggalAsn, { shouldValidate: true });
		}
	}, [nip, jenisPegawai, setValue, watch]);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditPegawai' onSubmit={handleSubmit(onSubmit)}>
				<FormTextField control={control} fieldName='instansi' label='Instansi' required />

				<FormSkpdField
					control={control}
					fieldName='skpdId'
					label='SKPD'
					onClear={() => {
						setValue('namaSkpd', '', { shouldValidate: true });
					}}
					onValueChange={(skpd) => {
						setValue('namaSkpd', skpd?.nama || '', { shouldValidate: true });
					}}
					params={{ isSubUnit: 0 }}
					required
				/>

				<FormTextField control={control} fieldName='namaTanpaGelar' label='Nama Tanpa Gelar' required />
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='gelarDepan'
					label='Gelar Depan'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='gelarBelakang'
					label='Gelar Belakang'
				/>
				<FormTextField
					control={control}
					description='Otomatis terisi sesuai Gelar Depan dan Belakang'
					fieldName='nama'
					label='Nama'
					readOnly
				/>
				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='jenisPegawai'
					items={ITEMS_JENIS_PEGAWAI}
					label='Jenis Pegawai'
					required
				/>
				<FormTextField className='@lg:min-w-3xs' control={control} fieldName='nip' label='NIP' />
				<FormTextField className='@lg:min-w-3xs' control={control} fieldName='nik' label='NIK' />
				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='jenisKelamin'
					items={ITEMS_JENIS_KELAMIN}
					label='Jenis Kelamin'
					required
				/>
				<FormPangkatField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='kodePangkatGolongan'
					label='Pangkat/Golongan'
				/>
				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='eselon'
					items={ITEMS_JENIS_ESELON}
					label='Eselon'
					type='number'
				/>
				<FormTextField control={control} fieldName='jabatan' label='Jabatan' required />
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tempatLahir'
					label='Tempat Lahir'
				/>
				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggalLahir'
					label='Tanggal Lahir'
				/>

				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggalAsn'
					label='Tanggal ASN'
				/>
				<FormTextareaField control={control} fieldName='alamat' label='Alamat' />
				<FormBooleanField control={control} fieldName='isTtd' label='Penandatangan?' type='number' />
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditPegawai' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
