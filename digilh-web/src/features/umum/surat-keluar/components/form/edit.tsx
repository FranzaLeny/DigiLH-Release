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
import { PATHNAME as SURAT_PENGANTAR_PATHNAME } from '@/features/umum/surat-pengantar/constants';
import { FormDateField } from '@/shared/components/field/date';
import { FormRadioGroupField } from '@/shared/components/field/radio-group';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { FormSelectField } from '@/shared/components/field/select';
import { FormSortableCardListField } from '@/shared/components/field/sortable-card-list';
import { FormTextField } from '@/shared/components/field/text';
import { FormTextareaField } from '@/shared/components/field/textarea';
import { Link } from '@/shared/components/ui/link';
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
	KATEGORI_SURAT_KELUAR_OPTIONS,
	QUERY_KEYS,
	SIFAT_SURAT
} from '../../constants';
import {
	type InputUpdateSchema,
	type OutputUpdateSchema,
	SuratKeluarUpdateSchema
} from '../../schema';
import { updateSuratKeluar } from '../../service';
import type { SuratKeluar } from '../../types';

const queryKey = QUERY_KEYS.all;

type EditFormProps = { onClose?: () => void; data: SuratKeluar };

export const EditForm = ({ onClose, data }: EditFormProps) => {
	const { back } = useRouter();
	const sifatList = SIFAT_SURAT;
	const {
		handleSubmit,
		control,
		setError,
		setValue,
		watch,
		reset,
		trigger,
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(SuratKeluarUpdateSchema),
		mode: 'onChange',
		defaultValues: {
			skpdId: data.skpdId,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
			kategori: data.kategori || 'SURAT-KELUAR',
			namaSkpd: data.namaSkpd,
			tanggal: data.tanggal,
			noTemplate: data.noTemplate ?? null,
			tujuan: data.tujuan ?? [],
			tembusan: data.tembusan ?? [],
			perihal: data.perihal,
			isiRingkas: data.isiRingkas,
			sifat: data.sifat,
			keterangan: data.keterangan ?? null
		}
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const [selectedKlasifikasi, setSelectedKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		data.klasifikasi || null
	);
	const [selectedPenomoran, setSelectedPenomoran] = useState<PenomoranListItem | null>(
		data.penomoran || null
	);

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => {
		resetFormEmpty(reset);
		if (onClose) onClose();
		else back();
	};

	const watchedKategori = useWatch({ control, name: 'kategori' }) || 'SURAT-KELUAR';
	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
	const watchedNoTemplate = useWatch({ control, name: 'noTemplate' });

	const isSk = watchedKategori === 'SURAT-KEPUTUSAN';
	const isLhu = watchedKategori === 'LHU';
	const hidePerihal = isSk || isLhu;
	const prevKategoriRef = useRef(watchedKategori);

	useEffect(() => {
		if (prevKategoriRef.current === watchedKategori) return;
		prevKategoriRef.current = watchedKategori;

		setSelectedPenomoran(null);
		setValue('penomoranId', '', { shouldValidate: true, shouldDirty: true });
		setValue('noTemplate', null, { shouldValidate: false });

		if (watchedKategori === 'SURAT-KEPUTUSAN') {
			setValue('perihal', getKategoriSuratKeluarLabel('SURAT-KEPUTUSAN'), {
				shouldValidate: true,
				shouldDirty: true
			});
			setValue('tujuan', [], { shouldValidate: true, shouldDirty: true });
			setValue('tembusan', [], { shouldValidate: true, shouldDirty: true });
		} else if (watchedKategori === 'LHU') {
			setValue('perihal', getKategoriSuratKeluarLabel('LHU'), {
				shouldValidate: true,
				shouldDirty: true
			});
		}
		void trigger();
	}, [watchedKategori, setValue, trigger]);

	const tahun = useMemo(() => {
		if (!watchedTanggal) return undefined;
		return watchedTanggal.split('-')[0];
	}, [watchedTanggal]);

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
		const effectiveKategori = input.kategori || 'SURAT-KELUAR';
		const isSkSubmit = effectiveKategori === 'SURAT-KEPUTUSAN';
		const isLhuSubmit = effectiveKategori === 'LHU';
		const payload: OutputUpdateSchema = {
			skpdId: input.skpdId,
			penomoranId: input.penomoranId,
			klasifikasiId: input.klasifikasiId,
			kategori: effectiveKategori,
			namaSkpd: input.namaSkpd,
			tanggal: input.tanggal,
			noTemplate: input.noTemplate?.trim() ? input.noTemplate.trim() : null,
			tujuan: isSkSubmit ? [] : input.tujuan,
			tembusan: isSkSubmit ? [] : input.tembusan,
			perihal:
				isSkSubmit || isLhuSubmit ? getKategoriSuratKeluarLabel(effectiveKategori) : input.perihal,
			isiRingkas: input.isiRingkas,
			sifat: input.sifat,
			keterangan: input.keterangan ?? null
		};
		await updateSuratKeluar(data.id, payload)
			.then(async () => {
				await invalidateQueries(queryKey, { removeQuery: data.id });
				toast.success('Data berhasil diubah');
				hadleClose();
			})
			.catch((e) => {
				const keys = Object.keys(payload) as (keyof OutputUpdateSchema)[];
				const { description, fieldErrors } = getFieldErrors(e, keys);
				toast.error('Gagal', {
					description: description || 'Terjadi kesalahan saat mengubah data surat keluar'
				});
				fieldErrors.forEach(({ key, message }) => {
					setError(key, { message, type: 'value' });
				});
			});
	};

	if (data.suratPengantar) {
		return (
			<div className='flex flex-col gap-4'>
				<div className='confirm-content'>
					<p>
						Data surat keluar <b>{data.perihal}</b> terhubung satu-ke-satu dengan{' '}
						<strong>Surat Pengantar</strong>. Perubahan data harus dilakukan melalui modul Surat Pengantar
						agar keduanya tetap sinkron.
					</p>
				</div>
				<div className='form-actions'>
					<Button onClick={hadleClose} type='button' variant='destructive'>
						Kembali
					</Button>
					<Button
						nativeButton={false}
						render={<Link href={`${SURAT_PENGANTAR_PATHNAME}/${data.suratPengantar.id}/edit`} />}
					>
						Ubah di Surat Pengantar
					</Button>
				</div>
			</div>
		);
	}

	return (
		<>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<form className='form-content' id='formEditSuratKeluar' onSubmit={handleSubmit(onSubmit)}>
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
				<FormSkpdField
					className='@lg:min-w-3xs'
					control={control}
					disabledItem={(v) => v.status !== STATUS.ACTIVE}
					fieldName='skpdId'
					label='SKPD'
					onValueChange={(skpd) => {
						if (skpd) {
							setValue('namaSkpd', skpd.nama, { shouldValidate: true });
						}
					}}
					required
				/>
				<AlertSkpdPrerequisites
					className='min-w-full!'
					requirePenomoranSk={watchedKategori === 'SURAT-KELUAR'}
					skpdId={watchedSkpdId}
					tahun={tahun ? Number(tahun) : undefined}
				/>

				<FormSelectField
					className='@lg:min-w-3xs'
					control={control}
					fieldName='sifat'
					items={sifatList}
					label='Sifat Surat'
					required
				/>
				<FormPenomoranField
					className='@lg:min-w-3xs'
					control={control}
					defaultValue={data.penomoran || undefined}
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
						tahun: tahun ? Number(tahun) : undefined,
						status: STATUS.ACTIVE,
						kategori: watchedKategori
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

				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Preview Nomor Surat'
					value={previewNomor || '-'}
				/>
				<ReadonlyField className='@lg:min-w-3xs' label='Nama SKPD' value={watch('namaSkpd')} />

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
							required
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
				<FormTextareaField
					control={control}
					fieldName='keterangan'
					label='Keterangan'
					name='keterangan_surat_keluar'
				/>
			</form>
			<div className='form-actions'>
				<Button disabled={isSubmitting} onClick={hadleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
				<Button disabled={!canSubmit} form='formEditSuratKeluar' type='submit'>
					Simpan Perubahan
				</Button>
			</div>
		</>
	);
};
