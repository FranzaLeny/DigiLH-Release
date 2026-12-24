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
import { QUERY_KEYS, SIFAT_SURAT } from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	SuratPengantarUpdateSchema
} from '../../schema';
import { updateSuratPengantar } from '../../service';
import type { SuratPengantar } from '../../types';
import { FormSuratPengantarItemsField } from '../common/item-list-field';

type EditFormProps = { onClose?: () => void; data: SuratPengantar };
const queryKey = QUERY_KEYS.all;

export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const { formatPangkat } = usePangkatGolongan();
	const [selectedKlasifikasi, setSelectedKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		data.klasifikasi ?? null
	);
	const [selectedPenomoran, setSelectedPenomoran] = useState<PenomoranListItem | null>(
		data.penomoran ?? null
	);

	const {
		handleSubmit,
		control,
		setError,
		setValue,
		watch,
		reset,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(SuratPengantarUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			skpdId: data.skpdId,
			namaSkpd: data.namaSkpd,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
			kopSuratId: data.kopSuratId ?? null,
			tanggal: data.tanggal,
			noTemplate: data.noTemplate ?? null,
			sifat: data.sifat,
			tujuan: data.tujuan ?? [],
			tempatTujuan: data.tempatTujuan ?? null,
			tembusan: data.tembusan ?? [],
			perihal: data.perihal ?? null,
			isiRingkas: data.isiRingkas ?? null,
			keterangan: data.keterangan ?? null,
			pegawaiTtdId: data.pegawaiTtdId ?? null,
			namaTtd: data.namaTtd,
			jabatanTtd: data.jabatanTtd ?? null,
			pangkatTtd: data.pangkatTtd ?? null,
			nipTtd: data.nipTtd ?? null,
			tempatTtd: data.tempatTtd,
			items: (data.items ?? []).map((item) => ({
				uraian: item.uraian,
				banyaknya: item.banyaknya,
				keterangan: item.keterangan ?? null
			}))
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;
	const { invalidateQueries } = useReactQuery();
	const handleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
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
				noUrut: data.noUrut,
				noPlaceholder: '000'
			}),
		[
			watchedNoTemplate,
			selectedPenomoran?.template,
			selectedPenomoran?.kode,
			selectedPenomoran?.kodeSkpd,
			watchedTanggal,
			watchedSifat,
			selectedKlasifikasi?.kode,
			data.noUrut
		]
	);

	const onSubmit = async (input: OutputUpdateSchema) => {
		const payload: OutputUpdateSchema = {
			...input,
			kopSuratId: input.kopSuratId || null,
			noTemplate: input.noTemplate?.trim() ? input.noTemplate.trim() : null,
			tempatTujuan: input.tempatTujuan?.trim() ? input.tempatTujuan.trim() : null,
			perihal: input.perihal?.trim() ? input.perihal.trim() : null,
			isiRingkas: input.isiRingkas?.trim() ? input.isiRingkas.trim() : null,
			keterangan: input.keterangan?.trim() ? input.keterangan.trim() : null,
			pegawaiTtdId: input.pegawaiTtdId || null,
			namaTtd: input.namaTtd?.trim() ? input.namaTtd.trim() : null,
			jabatanTtd: input.jabatanTtd?.trim() ? input.jabatanTtd.trim() : null,
			pangkatTtd: input.pangkatTtd?.trim() ? input.pangkatTtd.trim() : null,
			nipTtd: input.nipTtd?.trim() ? input.nipTtd.trim() : null,
			items: input.items?.map((item) => ({
				uraian: item.uraian.trim(),
				banyaknya: item.banyaknya.trim(),
				keterangan: item.keterangan?.trim() ? item.keterangan.trim() : null
			}))
		};
		await updateSuratPengantar(data.id, payload)
			.then(async () => {
				await Promise.all([
					invalidateQueries(queryKey, { removeQuery: data.id }),
					invalidateQueries(
						SURAT_KELUAR_QUERY_KEYS.all,
						data.suratKeluarId ? { removeQuery: data.suratKeluarId } : undefined
					)
				]);
				toast.success('Berhasil', { description: 'Surat pengantar berhasil diubah' });
				handleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data surat pengantar'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditSuratPengantar' onSubmit={handleSubmit(onSubmit)}>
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
					className='@lg:min-w-3xs'
					control={control}
					disabledItem={(v) => v.status !== STATUS.ACTIVE}
					fieldName='skpdId'
					label='SKPD'
					onValueChange={(skpd) => {
						if (skpd) {
							setValue('namaSkpd', skpd.nama);
						}
					}}
					required
				/>
				<AlertSkpdPrerequisites
					className='min-w-full!'
					requireKopSurat
					requirePenomoranSk
					skpdId={watchedSkpdId}
					tahun={tahun ? Number(tahun) : undefined}
				/>
				<FormPenomoranField
					className='@lg:min-w-3xs'
					control={control}
					defaultValue={data.penomoran || undefined}
					description='Menggunakan penomoran Surat Keluar.'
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
					defaultValue={data.klasifikasi}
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
					useDefault={false}
				/>
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Preview Nomor Surat'
					value={previewNomor || '-'}
				/>
				<ReadonlyField className='@lg:min-w-3xs' label='Nama SKPD' value={watch('namaSkpd')} />
				<FormTextField
					className='min-w-full!'
					control={control}
					fieldName='perihal'
					label='Perihal / Ringkasan (Opsional)'
				/>
				<FormTextareaField
					control={control}
					description='Opsional untuk Register Surat Keluar.'
					fieldName='isiRingkas'
					label='Isi Ringkas Surat Keluar (Opsional)'
				/>
				<FormSortableCardListField
					addButtonText='Tambah Tujuan Surat'
					className='min-w-full'
					control={control}
					emptyMessage='Belum ada tujuan surat'
					fieldName='tujuan'
					itemTitle='Jabatan / Instansi Tujuan'
					label='Tujuan Surat'
					required
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tempatTujuan'
					label='Tempat Tujuan (di ...)'
				/>
				<FormTextField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='tempatTtd'
					label='Tempat Pembuatan Surat'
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
					emptyMessage='Belum ada tembusan'
					fieldName='tembusan'
					itemTitle='Pihak Tembusan'
					label='Tembusan (Opsional)'
				/>
				<FormTextareaField control={control} fieldName='keterangan' label='Catatan Umum (Opsional)' />
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditSuratPengantar' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
