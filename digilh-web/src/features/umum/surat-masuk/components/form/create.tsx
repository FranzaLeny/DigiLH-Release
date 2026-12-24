'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormDateField } from '@/shared/components/field/date';
import { FormSelectField } from '@/shared/components/field/select';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { resetFormEmpty } from '@/shared/utils/form';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS, SIFAT_SURAT } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	SuratMasukCreateSchema
} from '../../schema';
import { createSuratMasuk } from '../../service';
import { PenerimaPreview } from '../common/penerima-preview';

type CreateFormProps = { onClose?: () => void; defaultValues?: Partial<InputCreateSchema> };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose, defaultValues }: CreateFormProps) => {
	const { back } = useRouter();
	const { pegawai: sessionPegawai } = useSessionContext();
	const isUserPegawai = Boolean(sessionPegawai?.id);
	const [selectedPegawai, setSelectedPegawai] = useState<PegawaiListItem | null>(null);

	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(SuratMasukCreateSchema),
		mode: 'onTouched',
		defaultValues: {
			...INITIAL_DEFAULT_VALUES,
			...defaultValues,
			pegawaiId: isUserPegawai && sessionPegawai ? sessionPegawai.id : defaultValues?.pegawaiId,
			namaPenerima: isUserPegawai && sessionPegawai ? sessionPegawai.nama : defaultValues?.namaPenerima
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;
	const { invalidateQueries } = useReactQuery();

	const watchedTanggalTerima = useWatch({ control, name: 'tanggalTerima' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedPegawaiId = useWatch({ control, name: 'pegawaiId' });

	const tahun = useMemo(() => {
		if (!watchedTanggalTerima) return undefined;
		const parsed = parseInt(watchedTanggalTerima.split('-')[0], 10);
		return Number.isNaN(parsed) ? undefined : parsed;
	}, [watchedTanggalTerima]);

	const handleCancel = () => {
		resetFormEmpty(reset);
		if (onClose) return onClose();
		back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		await createSuratMasuk({
			...data,
			noBerkas: data.noBerkas || null,
			noPetunjuk: data.noPetunjuk || null,
			noPaket: data.noPaket || null,
			pegawaiId: isUserPegawai && sessionPegawai ? sessionPegawai.id : data.pegawaiId || null,
			namaPenerima: isUserPegawai || data.pegawaiId ? undefined : data.namaPenerima || undefined
		})
			.then(async () => {
				await invalidateQueries(queryKey);
				toast.success('Berhasil', { description: 'Surat masuk berhasil ditambahkan' });
				handleCancel();
			})
			.catch((e) => {
				const keys = Object.keys(data) as (keyof InputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menyimpan surat masuk'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSuratMasuk' onSubmit={handleSubmit(onSubmit)}>
				<FormSkpdField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='skpdId'
					label='SKPD'
					onValueChange={(skpd) => {
						setValue('namaSkpd', skpd?.nama ?? '', { shouldDirty: true, shouldValidate: true });
						setValue('penomoranId', '', { shouldDirty: true, shouldValidate: true });
					}}
					params={{ status: STATUS.ACTIVE }}
					required
				/>

				<FormPenomoranField
					className='@lg:min-w-3xs'
					control={control}
					disabled={!watchedSkpdId}
					fieldName='penomoranId'
					label='Penomoran Agenda Surat Masuk'
					params={{
						kategori: 'SURAT-MASUK',
						skpdId: watchedSkpdId || undefined,
						tahun,
						status: STATUS.ACTIVE
					}}
					required
				/>

				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggalTerima'
					label='Tanggal Terima'
					required
				/>
				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggalSurat'
					label='Tanggal Surat'
					required
				/>

				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='sifat'
					items={SIFAT_SURAT}
					label='Sifat Surat'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='pengirim'
					label='Pengirim'
					placeholder='Nama instansi / pengirim surat'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='noSurat'
					label='Nomor Surat'
					placeholder='Masukkan nomor surat pengirim'
					required
				/>

				<FormTextareaField
					className='basis-full'
					control={control}
					fieldName='perihal'
					label='Perihal'
					placeholder='Masukkan perihal surat masuk'
					required
				/>

				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='noBerkas'
					label='Nomor Berkas'
					placeholder='Opsional'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='noPetunjuk'
					label='Nomor Petunjuk'
					placeholder='Opsional'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='noPaket'
					label='Nomor Paket'
					placeholder='Opsional'
				/>

				{isUserPegawai && sessionPegawai ? (
					<div className='basis-full'>
						<PenerimaPreview
							fallback={{ namaPenerima: sessionPegawai.nama, nipPenerima: sessionPegawai.nip }}
						/>
					</div>
				) : (
					<>
						<FormPegawaiField
							className='basis-full'
							control={control}
							fieldName='pegawaiId'
							label='Pegawai Penerima'
							onValueChange={(pg) => {
								setSelectedPegawai(pg ?? null);
								if (pg?.id) {
									setValue('namaPenerima', pg.nama, { shouldDirty: true, shouldValidate: true });
								} else {
									setValue('namaPenerima', '', { shouldDirty: true, shouldValidate: true });
								}
							}}
							params={{ status: STATUS.ACTIVE, skpdId: watchedSkpdId || undefined }}
						/>

						{watchedPegawaiId ? (
							<div className='basis-full'>
								<PenerimaPreview pegawai={selectedPegawai} />
							</div>
						) : (
							<FormTextField
								className='basis-full'
								control={control}
								fieldName='namaPenerima'
								label='Nama Penerima (Manual)'
								placeholder='Isi nama penerima jika tidak memilih pegawai'
								required
							/>
						)}
					</>
				)}
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleCancel} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateSuratMasuk' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
