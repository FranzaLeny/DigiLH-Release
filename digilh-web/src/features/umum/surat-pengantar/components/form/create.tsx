'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormKopSuratField } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { FormPegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import { AlertSkpdPrerequisites } from '@/features/umum/skpd/components/common/alert-skpd-prerequisites';
import { FormSkpdField } from '@/features/umum/skpd/components/common/field-skpd';
import { QUERY_KEYS as SURAT_KELUAR_QUERY_KEYS } from '@/features/umum/surat-keluar/constants';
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
import { resetFormEmpty } from '@/shared/utils/form';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import { INITIAL_DEFAULT_VALUES, QUERY_KEYS, SIFAT_SURAT } from '../../constants';
import {
	type InputCreateSchema,
	type OutputCreateSchema,
	SuratPengantarCreateSchema
} from '../../schema';
import { createSuratPengantar } from '../../service';
import type { SuratPengantar } from '../../types';
import { FormSuratPengantarItemsField } from '../common/item-list-field';

type CreateFormProps = { onClose?: () => void; defaultValues?: Partial<SuratPengantar> };
const queryKey = QUERY_KEYS.all;

export const CreateForm = ({ onClose, defaultValues }: CreateFormProps) => {
	const { back } = useRouter();
	const { formatPangkat } = usePangkatGolongan();
	const [selectedKlasifikasi, setSelectedKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		defaultValues?.klasifikasi ?? null
	);
	const [selectedPenomoran, setSelectedPenomoran] = useState<PenomoranListItem | null>(
		defaultValues?.penomoran ?? null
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
		resolver: zodResolver(SuratPengantarCreateSchema),
		mode: 'onTouched',
		defaultValues: {
			...INITIAL_DEFAULT_VALUES,
			skpdId: defaultValues?.skpdId ?? '',
			namaSkpd: defaultValues?.namaSkpd ?? ''
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;
	const { invalidateQueries } = useReactQuery();

	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
	const watchedPenomoranId = useWatch({ control, name: 'penomoranId' });
	const watchedKlasifikasiId = useWatch({ control, name: 'klasifikasiId' });
	const watchedNoTemplate = useWatch({ control, name: 'noTemplate' });

	const tahun = useMemo(() => watchedTanggal?.split('-')[0], [watchedTanggal]);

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

	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const onSubmit = async (data: OutputCreateSchema) => {
		const payload: OutputCreateSchema = {
			...data,
			kopSuratId: data.kopSuratId || null,
			noTemplate: data.noTemplate?.trim() ? data.noTemplate.trim() : null,
			tempatTujuan: data.tempatTujuan?.trim() ? data.tempatTujuan.trim() : null,
			perihal: data.perihal?.trim() ? data.perihal.trim() : null,
			isiRingkas: data.isiRingkas?.trim() ? data.isiRingkas.trim() : null,
			keterangan: data.keterangan?.trim() ? data.keterangan.trim() : null,
			pegawaiTtdId: data.pegawaiTtdId || null,
			namaTtd: data.namaTtd?.trim() ? data.namaTtd.trim() : null,
			jabatanTtd: data.jabatanTtd?.trim() ? data.jabatanTtd.trim() : null,
			pangkatTtd: data.pangkatTtd?.trim() ? data.pangkatTtd.trim() : null,
			nipTtd: data.nipTtd?.trim() ? data.nipTtd.trim() : null,
			items: data.items.map((item) => ({
				uraian: item.uraian.trim(),
				banyaknya: item.banyaknya.trim(),
				keterangan: item.keterangan?.trim() ? item.keterangan.trim() : null
			}))
		};
		await createSuratPengantar(payload)
			.then(async () => {
				resetFormEmpty(reset);
				await Promise.all([
					invalidateQueries(queryKey),
					invalidateQueries(SURAT_KELUAR_QUERY_KEYS.all)
				]);
				toast.success('Berhasil', { description: 'Surat pengantar berhasil ditambahkan' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputCreateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat menambah data surat pengantar'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	const isStep1Valid = Boolean(watchedTanggal && watchedSkpdId && watchedSifat);
	const isStep2Valid = isStep1Valid && Boolean(watchedPenomoranId && watchedKlasifikasiId);

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formCreateSuratPengantar' onSubmit={handleSubmit(onSubmit)}>
				<FormDateField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tanggal'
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
					requireKopSurat
					requirePenomoranSk
					skpdId={watchedSkpdId}
					tahun={tahun ? Number(tahun) : undefined}
				/>

				{isStep1Valid && (
					<>
						<FormPenomoranField
							className='@lg:min-w-3xs'
							control={control}
							description='Menggunakan penomoran Surat Keluar karena Surat Pengantar adalah bagian dari Surat Keluar.'
							fieldName='penomoranId'
							label='Penomoran Surat Keluar'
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
								tahun: tahun ? Number(tahun) : undefined,
								status: STATUS.ACTIVE,
								kategori: 'SURAT-KELUAR'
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
						<FormKopSuratField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='kopSuratId'
							label='Kop Surat (Opsional)'
							params={{ skpdId: watchedSkpdId, status: STATUS.ACTIVE }}
							useDefault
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
						<FormTextField
							className='min-w-full!'
							control={control}
							description='Opsional. Jika dikosongkan, otomatis diisi dari item pertama yang dikirim.'
							fieldName='perihal'
							label='Perihal / Ringkasan (Opsional)'
							placeholder='Contoh: Penyampaian Laporan Realisasi Anggaran Triwulan IV'
						/>
						<FormTextareaField
							control={control}
							description='Opsional untuk Register Surat Keluar. Jika dikosongkan, otomatis dirangkum dari daftar naskah/barang.'
							fieldName='isiRingkas'
							label='Isi Ringkas Surat Keluar (Opsional)'
						/>
						<FormSortableCardListField
							addButtonText='Tambah Tujuan Surat'
							className='min-w-full'
							control={control}
							description='Ditulis sebagai "Kepada Yth. ..." sesuai format Permendagri Nomor 1 Tahun 2023.'
							emptyMessage='Belum ada tujuan surat'
							fieldName='tujuan'
							itemTitle='Jabatan / Instansi Tujuan'
							label='Tujuan Surat'
							placeholder='Contoh: Kepala Badan Keuangan Daerah Kabupaten Lembata'
							required
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='tempatTujuan'
							label='Tempat Tujuan (di ...)'
							placeholder='Contoh: Lewoleba'
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='tempatTtd'
							label='Tempat Pembuatan Surat'
							placeholder='Contoh: Lewoleba'
							required
						/>

						<FormSuratPengantarItemsField control={control} />

						<FormPegawaiField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='pegawaiTtdId'
							label='Penandatangan'
							onValueChange={(pg) => {
								if (pg && !Array.isArray(pg) && pg.id) {
									setValue('namaTtd', pg.nama, { shouldDirty: true, shouldValidate: true });
									setValue('jabatanTtd', pg.jabatan ?? null, { shouldDirty: true });
									setValue(
										'pangkatTtd',
										pg.kodePangkatGolongan ? formatPangkat(pg.kodePangkatGolongan) : null,
										{ shouldDirty: true }
									);
									setValue('nipTtd', pg.nip ?? null, { shouldDirty: true });
								} else {
									setValue('namaTtd', '', { shouldDirty: true, shouldValidate: true });
									setValue('jabatanTtd', null, { shouldDirty: true, shouldValidate: true });
									setValue('pangkatTtd', null, { shouldDirty: true, shouldValidate: true });
									setValue('nipTtd', null, { shouldDirty: true, shouldValidate: true });
								}
							}}
							params={{ status: STATUS.ACTIVE, isTtd: 1 }}
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							description='Otomatis terisi dari pegawai yang dipilih, atau isi manual.'
							fieldName='namaTtd'
							label='Nama Penandatangan'
							required
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='jabatanTtd'
							label='Jabatan Penandatangan'
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='pangkatTtd'
							label='Pangkat / Golongan Penandatangan'
						/>
						<FormTextField
							className='@lg:min-w-3xs'
							control={control}
							fieldName='nipTtd'
							label='NIP Penandatangan'
						/>

						<FormSortableCardListField
							addButtonText='Tambah Tembusan'
							className='min-w-full'
							control={control}
							description='Daftar tembusan surat (opsional).'
							emptyMessage='Belum ada tembusan'
							fieldName='tembusan'
							itemTitle='Pihak Tembusan'
							label='Tembusan (Opsional)'
							placeholder='Contoh: Bupati Lembata (sebagai laporan)'
						/>
						<FormTextareaField control={control} fieldName='keterangan' label='Catatan Umum (Opsional)' />
					</>
				)}
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formCreateSuratPengantar' type='submit'>
					Simpan
				</Button>
			</div>
		</>
	);
};
