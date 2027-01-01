'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { QUERY_KEYS as SKPD_QUERY_KEYS } from '@/features/umum/skpd/constants';
import type { SkpdListItem } from '@/features/umum/skpd/types';
import { FormDateField } from '@/shared/components/field/date';
import { FormNumberField } from '@/shared/components/field/number';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTahunField } from '@/shared/components/field/tahun';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Button } from '@/shared/components/ui/button';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { STATUS } from '@/shared/constants/status';
import {
	WC_BULAN,
	WC_KLASIFIKASI,
	WC_KODE,
	WC_NO,
	WC_SIFAT,
	WC_SKPD,
	WC_TAHUN
} from '@/shared/constants/surat';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { KATEGORI_PENOMORAN_OPTIONS, QUERY_KEYS } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	PenomoranUpdateSchema
} from '../../schema';
import { updatePenomoran } from '../../service';
import type { JenisNaskahListItem, Penomoran } from '../../types';
import { FormJenisNaskahField } from '../common/field-jenis-naskah';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: Penomoran };
export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const {
		handleSubmit,
		control,
		setError,
		setValue,
		watch,
		reset,
		formState: { isValid, isSubmitting, isDirty }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(PenomoranUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			jenisNaskahId: data.jenisNaskahId,
			tahun: data.tahun,
			skpdId: data.skpdId,
			nama: data.nama,
			kategori: data.kategori ?? 'SURAT-KELUAR',
			kode: data.kode ?? null,
			kodeSkpd: data.kodeSkpd ?? null,
			template: data.template ?? null,
			nomorUrut: data.nomorUrut ?? 0,
			tanggalTerakhir: data.tanggalTerakhir ? data.tanggalTerakhir.slice(0, 10) : null,
			deskripsi: data.deskripsi ?? null,
			keterangan: data.keterangan ?? null
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (penomoran: OutputUpdateSchema) => {
		const payload: OutputUpdateSchema = {
			jenisNaskahId: penomoran.jenisNaskahId,
			tahun: penomoran.tahun,
			skpdId: penomoran.skpdId,
			nama: penomoran.nama,
			kategori: penomoran.kategori,
			kode: penomoran.kode ?? null,
			kodeSkpd: penomoran.kodeSkpd ?? null,
			template: penomoran.template || null,
			nomorUrut: penomoran.nomorUrut,
			tanggalTerakhir: penomoran.tanggalTerakhir || null,
			deskripsi: penomoran.deskripsi ?? null,
			keterangan: penomoran.keterangan ?? null
		};
		await updatePenomoran(data.id, payload)
			.then(async () => {
				await Promise.all([
					invalidateQueries(queryKey, { removeQuery: data.id }),
					invalidateQueries(SKPD_QUERY_KEYS.prerequisitesAll)
				]);
				toast.success('Berhasil', { description: 'Data berhasil diubah' });
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data penomoran'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const handleSkpdChange = (skpd: SkpdListItem | null) => {
		const kodeSkpd = watch('kodeSkpd');
		skpd?.singkatan && !kodeSkpd && setValue('kodeSkpd', skpd?.singkatan, { shouldValidate: true });
	};

	const handleJenisNaskahChange = (jenisNaskah?: JenisNaskahListItem | null) => {
		if (jenisNaskah?.kode && !watch('kode')) {
			setValue('kode', jenisNaskah.kode, { shouldValidate: true });
		}
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditPenomoran' onSubmit={handleSubmit(onSubmit)}>
				<FormSkpdField
					control={control}
					disabledItem={(v) => v.status !== STATUS.ACTIVE}
					fieldName='skpdId'
					onValueChange={handleSkpdChange}
					required
				/>
				<FormJenisNaskahField
					control={control}
					defaultValue={data.jenisNaskah as JenisNaskahListItem}
					fieldName='jenisNaskahId'
					label='Jenis Naskah'
					onValueChange={handleJenisNaskahChange}
					required
				/>
				<FormTextField
					autoFocus
					control={control}
					fieldName='nama'
					label='Nama Penomoran Surat'
					name='nama_penomoran'
					required
				/>
				<FormSelectField
					control={control}
					fieldName='kategori'
					items={KATEGORI_PENOMORAN_OPTIONS}
					label='Kategori'
					required
				/>
				<FormTextField
					control={control}
					description={`Placeholder yang didukung: ${WC_SIFAT}, ${WC_KLASIFIKASI}, ${WC_KODE}, ${WC_SKPD}, ${WC_NO}, ${WC_BULAN}, ${WC_TAHUN}`}
					fieldName='template'
					label='Template Penomoran'
					name='template_penomoran'
					placeholder={`Contoh: ${WC_SIFAT}/${WC_KLASIFIKASI}/${WC_SKPD}/${WC_NO}/${WC_BULAN}/${WC_TAHUN}`}
				/>
				<FormNumberField
					className='@lg:min-w-[calc(1/2*100%-var(--spacing)*4)]'
					control={control}
					fieldName='nomorUrut'
					label='Nomor Urut '
					required
				/>
				<FormDateField
					className='@lg:min-w-[calc(1/2*100%-var(--spacing)*4)]'
					control={control}
					description='Tanggal terakhir penomoran digunakan'
					fieldName='tanggalTerakhir'
					label='Tanggal Terakhir Penomoran'
				/>
				<FormTahunField
					className='@lg:min-w-[calc(1/4*100%-var(--spacing)*4)]'
					control={control}
					fieldName='tahun'
					label='Tahun'
					required
				/>

				<FormTextField
					className='@lg:min-w-[calc(1/4*100%-var(--spacing)*4)]'
					control={control}
					fieldName='kode'
					label='Kodefikasi'
					name='kode_penomoran'
					required={Boolean(watch('template')?.includes(WC_KODE))}
				/>
				<FormTextField
					className='@lg:min-w-[calc(1/4*100%-var(--spacing)*4)]'
					control={control}
					fieldName='kodeSkpd'
					label='Kode SKPD'
					required={Boolean(watch('template')?.includes(WC_SKPD))}
				/>
				<FormTextField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					name='keterangan_penomoran'
				/>
				<FormTextareaField
					control={control}
					fieldName='deskripsi'
					label='Deskripsi'
					name='deskripsi_penomoran'
				/>
			</form>

			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditPenomoran' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
