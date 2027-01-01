'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { QUERY_KEYS as SKPD_QUERY_KEYS } from '@/features/umum/skpd/constants';
import type { SkpdListItem } from '@/features/umum/skpd/types';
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
import { useTahun } from '@/shared/hooks/use-tahun';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, KATEGORI_PENOMORAN_OPTIONS, QUERY_KEYS } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	PenomoranCreateSchema
} from '../../schema';
import { createPenomoran } from '../../service';
import type { JenisNaskahListItem, Penomoran } from '../../types';
import { FormJenisNaskahField } from '../common/field-jenis-naskah';

type CreateFormProps = { onClose?: () => void; defaultValues?: Partial<Penomoran> };

const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose, defaultValues = {} }: CreateFormProps) => {
	const { back } = useRouter();
	const { tahun } = useTahun();

	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		watch,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(PenomoranCreateSchema),
		mode: 'onTouched',
		defaultValues: { ...INITIAL_DEFAULT_VALUES, ...defaultValues, tahun: tahun }
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();
	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		const payload: OutputCreateSchema = {
			jenisNaskahId: data.jenisNaskahId,
			tahun: data.tahun,
			skpdId: data.skpdId,
			nama: data.nama,
			kategori: data.kategori,
			kode: data.kode ?? null,
			kodeSkpd: data.kodeSkpd ?? null,
			template: data.template || null,
			nomorUrut: data.nomorUrut ?? 0,
			deskripsi: data.deskripsi ?? null,
			keterangan: data.keterangan ?? null
		};
		await createPenomoran(payload)
			.then(async () => {
				resetFormEmpty(reset);
				await Promise.all([
					invalidateQueries(queryKey),
					invalidateQueries(SKPD_QUERY_KEYS.prerequisitesAll)
				]);
				toast.success('Berhasil', { description: 'Data berhasil ditambahkan' });
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data penomoran'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const handleSkpdChange = (skpd: SkpdListItem | null) => {
		setValue('kodeSkpd', skpd?.singkatan || null, { shouldValidate: true, shouldDirty: true });
	};

	const handleJenisNaskahChange = (jenisNaskah?: JenisNaskahListItem | null) => {
		if (!jenisNaskah) return;
		const tahun = watch('tahun');
		setValue(
			'nama',
			`Agenda ${jenisNaskah.kode || jenisNaskah.nama} DLH ${tahun ? `${tahun}` : ''}: ${jenisNaskah.nama}`,
			{ shouldValidate: true, shouldDirty: true }
		);
		if (jenisNaskah.kode && !watch('kode')) {
			setValue('kode', jenisNaskah.kode, { shouldValidate: true, shouldDirty: true });
		}
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreatePenomoran' onSubmit={handleSubmit(onSubmit)}>
				<FormSkpdField
					control={control}
					fieldName='skpdId'
					onValueChange={handleSkpdChange}
					params={{ status: STATUS.ACTIVE }}
					required
				/>

				<FormJenisNaskahField
					control={control}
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
					placeholder='Deskripsi singkat'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreatePenomoran' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
