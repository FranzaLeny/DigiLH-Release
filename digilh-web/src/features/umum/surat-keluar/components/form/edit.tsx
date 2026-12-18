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
import { PATHNAME as SURAT_PENGANTAR_PATHNAME } from '@/features/umum/surat-pengantar/constants';
import { FormDateField } from '@/shared/components/field/date';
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
import { syncNomorSuratTemplate } from '@/shared/utils/format';
import { zodResolver } from '@/shared/utils/zod';
import { QUERY_KEYS, SIFAT_SURAT } from '../../constants';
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
		formState: { isSubmitting, isDirty, isValid }
	} = useForm<InputUpdateSchema, unknown, OutputUpdateSchema>({
		resolver: zodResolver(SuratKeluarUpdateSchema),
		mode: 'onTouched',
		defaultValues: {
			skpdId: data.skpdId,
			penomoranId: data.penomoranId,
			klasifikasiId: data.klasifikasiId,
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
	const [kodeSkpd, setKodeSkpd] = useState<string>(data.skpd?.singkatan ?? '');

	const { invalidateQueries } = useReactQuery();

	const hadleClose = () => (onClose ? onClose() : back());

	const watchedTanggal = useWatch({ control, name: 'tanggal' });
	const watchedSkpdId = useWatch({ control, name: 'skpdId' });
	const watchedSifat = useWatch({ control, name: 'sifat' });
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

	const onSubmit = async (input: OutputUpdateSchema) => {
		const payload: OutputUpdateSchema = {
			skpdId: input.skpdId,
			penomoranId: input.penomoranId,
			klasifikasiId: input.klasifikasiId,
			namaSkpd: input.namaSkpd,
			tanggal: input.tanggal,
			noTemplate: input.noTemplate?.trim() ? input.noTemplate.trim() : null,
			tujuan: input.tujuan,
			tembusan: input.tembusan,
			perihal: input.perihal,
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
							setValue('namaSkpd', skpd.nama);
							setKodeSkpd(skpd.singkatan || '');
						}
					}}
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
				<FormPenomoranField
					className='@lg:min-w-3xs'
					control={control}
					defaultValue={data.penomoran || undefined}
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
					defaultValue={data.klasifikasi}
					fieldName='klasifikasiId'
					label='Klasifikasi Surat'
					onValueChange={(item) => {
						const klas = Array.isArray(item) ? item[0] : item;
						setSelectedKlasifikasi(klas || null);
					}}
					required
				/>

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

				<FormTextField
					className='min-w-full!'
					control={control}
					fieldName='perihal'
					label='Perihal'
					required
				/>

				<FormTextareaField control={control} fieldName='isiRingkas' label='Isi Ringkas' required />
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
