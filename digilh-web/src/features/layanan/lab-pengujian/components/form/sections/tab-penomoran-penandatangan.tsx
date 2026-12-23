'use client';

import { useMemo, useState } from 'react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormPermohonanField } from '@/features/layanan/lab-permohonan/components/common/field-permohonan';
import type { LabPermohonanListItem } from '@/features/layanan/lab-permohonan/types';
import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormKopSuratField } from '@/features/umum/kop-surat/components/common/field-kop-surat';
import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import { PegawaiField } from '@/features/umum/pegawai/components/common/field-pegawai';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import { FormDateField } from '@/shared/components/field/date';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/tabs';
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
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import type { InputCreateSchema } from '../../../schema';
import type { LabPengujianDetailData } from '../../../types';

type TabPenomoranPenandatanganProps = {
	control: Control<InputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	disabled?: boolean;
	defaultValues?: LabPengujianDetailData;
};

export const TabPenomoranPenandatangan = ({
	control,
	setValue,
	disabled = false,
	defaultValues
}: TabPenomoranPenandatanganProps) => {
	const { formatPangkat } = usePangkatGolongan();
	const [penomoran, setPenomoran] = useState<PenomoranListItem | null>(
		(defaultValues?.penomoran as PenomoranListItem | undefined) ?? null
	);
	const [klasifikasi, setKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		(defaultValues?.klasifikasi as SuratKlasifikasiListItem | undefined) ?? null
	);

	const tanggal = useWatch({ control, name: 'tanggal' });
	const nomorTemplate = useWatch({ control, name: 'nomorTemplate' });
	const penandatangan1Id = useWatch({ control, name: 'penandatangan1Id' });
	const penandatangan2Id = useWatch({ control, name: 'penandatangan2Id' });

	const previewNomor = useMemo(
		() =>
			resolveNomorSuratPreview({
				template: nomorTemplate,
				penomoranTemplate: penomoran?.template || defaultValues?.penomoran?.template,
				tanggal,
				sifat: 'R',
				klasifikasiKode: klasifikasi?.kode?.trim(),
				kode: penomoran?.kode?.trim() || defaultValues?.penomoran?.kode?.trim(),
				kodeSkpd: penomoran?.kodeSkpd?.trim() || defaultValues?.penomoran?.kodeSkpd?.trim(),
				noUrut: defaultValues?.nomorUrut,
				noPlaceholder: WC_NO
			}),
		[
			nomorTemplate,
			penomoran?.template,
			penomoran?.kode,
			penomoran?.kodeSkpd,
			defaultValues?.penomoran?.template,
			defaultValues?.penomoran?.kode,
			defaultValues?.penomoran?.kodeSkpd,
			defaultValues?.nomorUrut,
			tanggal,
			klasifikasi?.kode
		]
	);

	const handlePenandatangan1Select = (peg?: PegawaiListItem | null) => {
		if (peg) {
			setValue('penandatangan1Id', peg.id, { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Nama', peg.nama, { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Nip', peg.nip || '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Jabatan', peg.jabatan || 'Kepala UPTD Laboratorium Lingkungan', {
				shouldValidate: true,
				shouldDirty: true
			});
			const formattedPangkat = formatPangkat(peg.kodePangkatGolongan) || peg.kodePangkatGolongan || '';
			setValue('penandatangan1Pangkat', formattedPangkat, { shouldValidate: true, shouldDirty: true });
		} else {
			setValue('penandatangan1Id', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Nama', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Nip', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Jabatan', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan1Pangkat', '', { shouldValidate: true, shouldDirty: true });
		}
	};

	const handlePenandatangan2Select = (peg?: PegawaiListItem | null) => {
		if (peg) {
			setValue('penandatangan2Id', peg.id, { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Nama', peg.nama, { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Nip', peg.nip || '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Jabatan', peg.jabatan || 'Kepala Dinas Lingkungan Hidup', {
				shouldValidate: true,
				shouldDirty: true
			});
			const formattedPangkat = formatPangkat(peg.kodePangkatGolongan) || peg.kodePangkatGolongan || '';
			setValue('penandatangan2Pangkat', formattedPangkat, { shouldValidate: true, shouldDirty: true });
		} else {
			setValue('penandatangan2Id', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Nama', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Nip', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Jabatan', '', { shouldValidate: true, shouldDirty: true });
			setValue('penandatangan2Pangkat', '', { shouldValidate: true, shouldDirty: true });
		}
	};

	const handlePermohonanSelect = (perm?: LabPermohonanListItem | null) => {
		const permId = perm?.id ?? '';
		setValue('permohonanId', permId || null, { shouldValidate: true, shouldDirty: true });
	};

	return (
		<TabsContent
			className='card form-content @container @sm:*:min-w-[calc(50%-var(--spacing)*6)]'
			value='penomoran-penandatangan'
		>
			{/* Kolom Kiri: Penomoran & Administrasi LHU */}
			<h4 className='text-foreground min-w-full! text-sm font-bold'>
				1. Penomoran Laporan Hasil Uji (LHU)
			</h4>
			<p className='text-muted-foreground min-w-full! text-xs'>
				Atur tanggal laporan, SKPD, jenis naskah, klasifikasi surat, format nomor surat, dan kop
				instansi.
			</p>

			<FormDateField
				control={control}
				description='Tanggal ditandatanganinya Laporan Hasil Uji (LHU)'
				disabled={disabled}
				fieldName='tanggal'
				label='Tanggal Laporan LHU'
				required
			/>

			<FormTextField
				control={control}
				description='Nama kota atau lokasi tempat penandatanganan dokumen LHU'
				disabled={disabled}
				fieldName='tempatTtd'
				label='Tempat Penandatanganan'
				placeholder='Contoh: Lewoleba'
				required
			/>

			<FormPenomoranField
				control={control}
				defaultValue={defaultValues?.penomoran as PenomoranListItem | undefined}
				disabled={disabled}
				fieldName='penomoranId'
				label='Buku Agenda Penomoran LHU'
				onValueChange={(item) => {
					setPenomoran(item || null);
					if (item) {
						setValue('nomorTemplate', item.template?.trim() || item.kode?.trim() || null, {
							shouldValidate: true,
							shouldDirty: true
						});
					}
				}}
				params={{ status: STATUS.ACTIVE }}
				placeholder='Pilih Buku Agenda Penomoran...'
				required
			/>

			<FormKlasifikasiField
				control={control}
				defaultValue={defaultValues?.klasifikasi as SuratKlasifikasiListItem | undefined}
				disabled={disabled}
				fieldName='klasifikasiId'
				label='Klasifikasi Surat LHU (Opsional)'
				onValueChange={(item) => {
					const selected = Array.isArray(item) ? item[0] : item;
					setKlasifikasi(selected || null);
				}}
				params={{ kategori: 'LHU' }}
				placeholder='Pilih Klasifikasi Surat LHU...'
			/>

			<FormTextField
				className='min-w-full'
				control={control}
				description={`Preview: ${previewNomor || '-'} (Wildcard: ${WC_SIFAT}, ${WC_KLASIFIKASI}, ${WC_KODE}, ${WC_SKPD}, ${WC_NO}, ${WC_BULAN}, ${WC_TAHUN})`}
				disabled={disabled}
				fieldName='nomorTemplate'
				label='Template Format Nomor LHU (Opsional)'
				placeholder={`R/${WC_KLASIFIKASI}/${WC_SKPD}/${WC_NO}/${WC_BULAN}/${WC_TAHUN}`}
			/>

			<FormKopSuratField
				className='min-w-full'
				control={control}
				disabled={disabled}
				fieldName='kopSuratId'
				label='Kop Surat Instansi / Laboratorium'
				required
				useDefault
			/>

			<FormPermohonanField
				className='min-w-full!'
				control={control}
				disabled={disabled}
				fieldName='permohonanId'
				label='Rujukan Permohonan Pengujian (Opsional)'
				onValueChange={handlePermohonanSelect}
				placeholder='Cari nomor permohonan atau nama pemohon...'
				showClear
			/>

			{/* Kolom Kanan: Penandatanganan Dokumen LHU */}
			<h4 className='text-foreground min-w-full! text-sm font-bold'>2. Pejabat Penandatangan LHU</h4>
			<p className='text-muted-foreground min-w-full! text-xs'>
				Pilih pejabat penandatangan teknis (Kepala UPTD Lab) dan pejabat pengesah utama (Kepala Dinas).
			</p>

			{/* 1. Kepala UPTD Lab */}
			<div className='card form-content'>
				<div className='text-foreground text-xs font-semibold'>
					Pejabat 1: Kepala UPTD Laboratorium Lingkungan
				</div>

				<PegawaiField
					disabled={disabled}
					label='Pilih Pegawai Kepala UPTD Lab'
					onValueChange={handlePenandatangan1Select}
					placeholder='Cari pegawai kepala lab...'
					required
					value={penandatangan1Id}
				/>

				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 1 (Kepala UPTD Lab)'
					disabled={disabled}
					fieldName='penandatangan1Nama'
					label='Nama Lengkap'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 1 (Kepala UPTD Lab)'
					disabled={disabled}
					fieldName='penandatangan1Nip'
					label='NIP'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 1 (Kepala UPTD Lab)'
					disabled={disabled}
					fieldName='penandatangan1Jabatan'
					label='Jabatan Kedinasan'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 1 (Kepala UPTD Lab)'
					disabled={disabled}
					fieldName='penandatangan1Pangkat'
					label='Pangkat / Golongan'
					readOnly
					required
				/>
			</div>

			{/* 2. Kepala Dinas */}
			<div className='card form-content'>
				<div className='text-foreground text-xs font-semibold'>
					Pejabat 2: Kepala Dinas Lingkungan Hidup
				</div>

				<PegawaiField
					disabled={disabled}
					label='Pilih Pegawai Kepala Dinas LH'
					onValueChange={handlePenandatangan2Select}
					placeholder='Cari pegawai kepala dinas...'
					required
					value={penandatangan2Id}
				/>

				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 2 (Kepala Dinas LH)'
					disabled={disabled}
					fieldName='penandatangan2Nama'
					label='Nama Lengkap'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 2 (Kepala Dinas LH)'
					disabled={disabled}
					fieldName='penandatangan2Nip'
					label='NIP'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 2 (Kepala Dinas LH)'
					disabled={disabled}
					fieldName='penandatangan2Jabatan'
					label='Jabatan Kedinasan'
					readOnly
					required
				/>
				<FormTextField
					className='min-w-full'
					control={control}
					description='Otomatis diisi oleh Pejabat 2 (Kepala Dinas LH)'
					disabled={disabled}
					fieldName='penandatangan2Pangkat'
					label='Pangkat / Golongan'
					readOnly
					required
				/>
			</div>
		</TabsContent>
	);
};
