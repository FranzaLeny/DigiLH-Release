'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormDateField } from '@/shared/components/field/date';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormSelectField } from '@/shared/components/field/select';
import { FormSortableCardListField } from '@/shared/components/field/sortable-card-list';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { syncNomorSuratTemplate } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS, SIFAT_SURAT } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	SuratKeluarCreateSchema
} from '../../schema';
import { createSuratKeluar } from '../../service';
import type { SuratKeluar } from '../../types';

type CreateFormProps = { onClose?: () => void; defaultValues?: Partial<SuratKeluar> };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose, defaultValues }: CreateFormProps) => {
	const { back } = useRouter();
	const sifatList = SIFAT_SURAT;
	const [kodeSkpd, setKodeSkpd] = useState<string>('');
	const [selectedKlasifikasi, setSelectedKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		null
	);
	const [selectedPenomoran, setSelectedPenomoran] = useState<PenomoranListItem | null>(
		defaultValues?.penomoran || null
	);

	const {
		handleSubmit,
		control,
		setError,
		reset,
		setValue,
		watch,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(SuratKeluarCreateSchema),
		mode: 'onTouched',
		defaultValues: { ...INITIAL_DEFAULT_VALUES, ...defaultValues }
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
	const watchedPenomoranId = useWatch({ control, name: 'penomoranId' });
	const watchedKlasifikasiId = useWatch({ control, name: 'klasifikasiId' });
	const watchedNoTemplate = useWatch({ control, name: 'noTemplate' });

	const tahun = useMemo(() => {
		if (!watchedTanggal) return undefined;
		return watchedTanggal.split('-')[0];
	}, [watchedTanggal]);

	const bulan = useMemo(() => {
		if (!watchedTanggal) return undefined;
		return watchedTanggal.split('-')[1];
	}, [watchedTanggal]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync noTemplate automatically
	useEffect(() => {
		if (!tahun || !bulan) return;
		const nextTemplate = syncNomorSuratTemplate({
			currentTemplate: watchedNoTemplate,
			penomoranTemplate: selectedPenomoran?.template,
			prefix: watchedSifat || 'B',
			klasifikasiKode: selectedKlasifikasi?.kode,
			skpdSingkatan: selectedPenomoran?.kodeSkpd || kodeSkpd,
			jenisNaskahKode: selectedPenomoran?.jenisNaskah?.kode,
			bulan,
			tahun
		});
		if (nextTemplate && nextTemplate !== watchedNoTemplate) {
			setValue('noTemplate', nextTemplate, { shouldDirty: true, shouldValidate: true });
		}
	}, [tahun, bulan, watchedSifat, selectedKlasifikasi, selectedPenomoran, kodeSkpd]);

	const hadleClose = () => (onClose ? onClose() : back());

	const onSubmit = async (data: OutputCreateSchema) => {
		const payload: OutputCreateSchema = {
			skpdId: data.skpdId,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
			namaSkpd: data.namaSkpd,
			tanggal: data.tanggal,
			noTemplate: data.noTemplate?.trim() ? data.noTemplate.trim() : null,
			tujuan: data.tujuan,
			tembusan: data.tembusan,
			perihal: data.perihal,
			isiRingkas: data.isiRingkas,
			sifat: data.sifat,
			keterangan: data.keterangan ?? null
		};
		await createSuratKeluar(payload)
			.then(async () => {
				reset();
				await invalidateQueries(queryKey);
				toast.success('Berhasil', { description: 'Data berhasil ditambahkan' });
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data surat keluar'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const isStep1Valid = !!watchedTanggal && !!watchedSkpdId && !!watchedSifat;
	const isStep2Valid = isStep1Valid && !!watchedPenomoranId && !!watchedKlasifikasiId;

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSuratKeluar' onSubmit={handleSubmit(onSubmit)}>
				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggal'
					label='Tanggal'
					required
				/>
				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='sifat'
					items={sifatList}
					label='Sifat Surat'
					required
				/>
				<FormSkpdField
					control={control}
					fieldName='skpdId'
					label='SKPD'
					onValueChange={(skpd) => {
						setValue('namaSkpd', skpd?.nama || '');
						setKodeSkpd(skpd?.singkatan || '');
					}}
					params={{ status: STATUS.ACTIVE }}
					required
				/>
				{isStep1Valid && (
					<>
						<FormPenomoranField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='penomoranId'
							label='Penomoran Surat'
							onValueChange={(item) => {
								setSelectedPenomoran(item || null);
							}}
							params={{
								skpdId: watchedSkpdId,
								tahun: tahun ? Number(tahun) : undefined,
								status: STATUS.ACTIVE
							}}
							required
						/>
						<FormKlasifikasiField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='klasifikasiId'
							label='Klasifikasi Surat'
							onValueChange={(item) => {
								const klas = Array.isArray(item) ? item[0] : item;
								setSelectedKlasifikasi(klas || null);
							}}
							required
						/>
					</>
				)}

				{isStep2Valid && (
					<>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							description='Opsional. Kosongkan untuk menggunakan template dari Penomoran Surat saat registrasi.'
							fieldName='noTemplate'
							label='Nomor Template (Opsional)'
							placeholder={
								selectedPenomoran?.template || 'Kosongkan untuk mengikuti template Penomoran Surat'
							}
						/>
						<ReadonlyField className='@lg:min-w-3xs' label='Nama SKPD' value={watch('namaSkpd')} />
						<FormTextField
							className='min-w-full!'
							control={control}
							fieldName='perihal'
							label='Perihal'
							required
						/>
						<FormTextareaField control={control} fieldName='isiRingkas' label='Isi Ringkas' required />
						<FormSortableCardListField
							addButtonText='Tambah Tujuan Surat'
							className='min-w-full'
							control={control}
							description='Daftar pihak/instansi tujuan surat. Seret (drag) item untuk mengatur urutan.'
							emptyMessage='Belum ada tujuan surat'
							fieldName='tujuan'
							itemTitle='Pihak / Instansi Tujuan'
							label='Tujuan Surat'
							placeholder='Contoh: Kepala Badan Perencanaan Pembangunan, Riset dan Inovasi Daerah...'
						/>
						<FormSortableCardListField
							addButtonText='Tambah Tembusan'
							className='min-w-full'
							control={control}
							description='Daftar tembusan surat dinas. Seret (drag) item untuk menyesuaikan urutan hierarki.'
							emptyMessage='Belum ada tembusan surat'
							fieldName='tembusan'
							itemTitle='Pihak Tembusan'
							label='Tembusan Surat'
							placeholder='Contoh: Bupati Lembata (sebagai laporan)...'
						/>

						<FormTextareaField
							control={control}
							fieldName='keterangan'
							label='Keterangan'
							name='keterangan_surat_keluar'
						/>
					</>
				)}
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateSuratKeluar' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
