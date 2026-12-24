'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import { AlertSkpdPrerequisites } from '@/features/umum/skpd/components/common/alert-skpd-prerequisites';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { FormDateField } from '@/shared/components/field/date';
import { FormRadioGroupField } from '@/shared/components/field/radio-group';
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
import { resetFormEmpty } from '@/shared/utils/form';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import {
	getKategoriSuratKeluarLabel,
	INITIAL_DEFAULT_VALUES,
	KATEGORI_SURAT_KELUAR_OPTIONS,
	QUERY_KEYS,
	SIFAT_SURAT
} from '../../constants';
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
		trigger,
		formState: { isSubmitting, isValid, isDirty }
	} = useForm<InputCreateSchema, unknown, OutputCreateSchema>({
		resolver: zodResolver(SuratKeluarCreateSchema),
		mode: 'onChange',
		defaultValues: { ...INITIAL_DEFAULT_VALUES, ...defaultValues }
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const { invalidateQueries } = useReactQuery();

	const watchedKategori = useWatch({ control, name: 'kategori' });
	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
	const watchedPenomoranId = useWatch({ control, name: 'penomoranId' });
	const watchedKlasifikasiId = useWatch({ control, name: 'klasifikasiId' });
	const watchedNoTemplate = useWatch({ control, name: 'noTemplate' });

	const isSk = watchedKategori === 'SURAT-KEPUTUSAN';
	const isLhu = watchedKategori === 'LHU';
	const hidePerihal = isSk || isLhu;
	const prevKategoriRef = useRef(watchedKategori);

	useEffect(() => {
		if (prevKategoriRef.current === watchedKategori) return;
		prevKategoriRef.current = watchedKategori;

		setSelectedPenomoran(null);
		setValue('penomoranId', '', { shouldValidate: false });
		setValue('noTemplate', null, { shouldValidate: false });

		if (watchedKategori === 'SURAT-KEPUTUSAN') {
			setValue('perihal', getKategoriSuratKeluarLabel('SURAT-KEPUTUSAN'), { shouldValidate: true });
			setValue('tujuan', [], { shouldValidate: true });
			setValue('tembusan', [], { shouldValidate: true });
		} else if (watchedKategori === 'LHU') {
			setValue('perihal', getKategoriSuratKeluarLabel('LHU'), { shouldValidate: true });
		} else {
			setValue('perihal', '', { shouldValidate: false });
		}
		void trigger();
	}, [watchedKategori, setValue, trigger]);

	const previewNomor = useMemo(
		() =>
			resolveNomorSuratPreview({
				template: watchedNoTemplate,
				penomoranTemplate: selectedPenomoran?.template,
				tanggal: watchedTanggal,
				sifat: watchedSifat || 'B',
				klasifikasiKode: selectedKlasifikasi?.kode,
				kode: selectedPenomoran?.kode,
				kodeSkpd: selectedPenomoran?.kodeSkpd,
				noPlaceholder: '000'
			}),
		[
			watchedNoTemplate,
			selectedPenomoran?.template,
			selectedPenomoran?.kode,
			selectedPenomoran?.kodeSkpd,
			watchedTanggal,
			watchedSifat,
			selectedKlasifikasi?.kode
		]
	);

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		const isSkSubmit = data.kategori === 'SURAT-KEPUTUSAN';
		const isLhuSubmit = data.kategori === 'LHU';
		const payload: OutputCreateSchema = {
			skpdId: data.skpdId,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
			kategori: data.kategori,
			namaSkpd: data.namaSkpd,
			tanggal: data.tanggal,
			noTemplate: data.noTemplate?.trim() ? data.noTemplate.trim() : null,
			tujuan: isSkSubmit ? [] : data.tujuan,
			tembusan: isSkSubmit ? [] : data.tembusan,
			perihal: isSkSubmit || isLhuSubmit ? getKategoriSuratKeluarLabel(data.kategori) : data.perihal,
			isiRingkas: data.isiRingkas,
			sifat: data.sifat,
			keterangan: data.keterangan ?? null
		};
		await createSuratKeluar(payload)
			.then(async () => {
				resetFormEmpty(reset);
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

	const isStep1Valid = !!watchedKategori && !!watchedTanggal && !!watchedSkpdId && !!watchedSifat;
	const isStep2Valid = isStep1Valid && !!watchedPenomoranId && !!watchedKlasifikasiId;

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSuratKeluar' onSubmit={handleSubmit(onSubmit)}>
				<FormRadioGroupField
					className='min-w-full!'
					control={control}
					fieldName='kategori'
					items={KATEGORI_SURAT_KELUAR_OPTIONS}
					label='Kategori Surat'
					required
				/>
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
						setValue('namaSkpd', skpd?.nama || '', { shouldValidate: true });
					}}
					params={{ status: STATUS.ACTIVE }}
					required
				/>
				<AlertSkpdPrerequisites
					className='min-w-full!'
					requirePenomoranSk={watchedKategori === 'SURAT-KELUAR'}
					skpdId={watchedSkpdId}
					tahun={watchedTanggal ? Number(watchedTanggal.split('-')[0]) : undefined}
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
								if (item) {
									setValue('noTemplate', item.template?.trim() || null, {
										shouldDirty: true,
										shouldValidate: true
									});
								}
							}}
							params={{
								skpdId: watchedSkpdId,
								tahun: watchedTanggal ? Number(watchedTanggal.split('-')[0]) : undefined,
								status: STATUS.ACTIVE,
								kategori: watchedKategori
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
						<ReadonlyField
							className='@lg:min-w-3xs'
							label='Preview Nomor Surat'
							value={previewNomor || '-'}
						/>
						<ReadonlyField className='@lg:min-w-3xs' label='Nama SKPD' value={watch('namaSkpd')} />
						{!hidePerihal && (
							<FormTextField
								className='min-w-full!'
								control={control}
								fieldName='perihal'
								label='Perihal'
								required
							/>
						)}
						<FormTextareaField
							className='min-w-full!'
							control={control}
							description={
								isSk
									? 'Wajib diawali "Surat Keputusan [Jabatan yang mengeluarkan] tentang [Judul Keputusan]"'
									: undefined
							}
							fieldName='isiRingkas'
							label='Isi Ringkas'
							placeholder={
								isSk
									? 'Contoh: Surat Keputusan Kepala Dinas Lingkungan Hidup tentang Penetapan Tim...'
									: undefined
							}
							required
						/>
						{!isSk && (
							<>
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
							</>
						)}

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
