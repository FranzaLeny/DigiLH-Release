'use client';

import { useCallback, useEffect, useState } from 'react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import type {
	InputCreateSchema,
	OutputCreateSchema
} from '@/features/umum/perjalanan-dinas/schema';
import type { PerjalananDinas } from '@/features/umum/perjalanan-dinas/types';
import { FormDateField } from '@/shared/components/field/date';
import { FormTextField } from '@/shared/components/field/text';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import {
	WC_BULAN_ROMAWI,
	WC_KLASIFIKASI,
	WC_KODE_SKPD,
	WC_NO_SPD,
	WC_NO_ST,
	WC_TAHUN
} from '@/shared/constants/surat';
import { syncNomorSuratTemplate } from '@/shared/utils/format';

type TabPenomoranProps = {
	control: Control<InputCreateSchema, unknown, OutputCreateSchema>;
	setValue: UseFormSetValue<InputCreateSchema>;
	defaultValues?: Partial<PerjalananDinas>;
};

export const TabPenomoran = ({ control, setValue, defaultValues }: TabPenomoranProps) => {
	const [penomoran, setPenomoran] = useState<PenomoranListItem | null>(
		defaultValues?.penomoran ?? null
	);
	const [spdPenomoran, setSpdPenomoran] = useState<PenomoranListItem | null>(
		defaultValues?.spdPenomoran ?? null
	);
	const [klasifikasi, setKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		defaultValues?.klasifikasi ?? null
	);
	const [spdKlasifikasi, setSpdKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		defaultValues?.spdKlasifikasi ?? null
	);

	const skpdId = useWatch({ control, name: 'skpdId' });
	const tahun = useWatch({ control, name: 'tahun' });
	const withSpd = useWatch({ control, name: 'withSpd' });

	const tanggal = useWatch({ control, name: 'tanggal' });
	const noTemplate = useWatch({ control, name: 'noTemplate' });

	const spdTanggal = useWatch({ control, name: 'spdTanggal' });
	const spdNoTemplate = useWatch({ control, name: 'spdNoTemplate' });
	const spdKlasifikasiId = useWatch({ control, name: 'spdKlasifikasiId' });

	const generateTemplate = useCallback(
		(
			date?: string | null,
			p?: PenomoranListItem | null,
			k?: SuratKlasifikasiListItem | null,
			currentTemplate?: string | null,
			noUrut = WC_NO_ST
		) => {
			if (!date || (!p && !k && !currentTemplate)) return '';
			const [y, m] = date.split('-');
			if (!y || !m) return '';

			return (
				syncNomorSuratTemplate({
					currentTemplate,
					penomoranTemplate: p?.template,
					prefix: 'B',
					klasifikasiKode: k?.kode?.trim() || p?.kode?.trim(),
					skpdSingkatan: p?.kodeSkpd?.trim() || defaultValues?.skpd?.singkatan?.trim(),
					jenisNaskahKode: p?.jenisNaskah?.kode?.trim(),
					bulan: m,
					tahun: y,
					noUrut
				}) || ''
			);
		},
		[defaultValues?.skpd?.singkatan]
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync ST template & spdTanggal
	useEffect(() => {
		if (!tanggal) return;

		const template = generateTemplate(tanggal, penomoran, klasifikasi, noTemplate, WC_NO_ST);
		if (template && template !== noTemplate) {
			setValue('noTemplate', template, { shouldValidate: true, shouldDirty: true });
		}

		if (!spdTanggal) {
			setValue('spdTanggal', tanggal, { shouldValidate: true, shouldDirty: true });
		}
	}, [tanggal, penomoran, klasifikasi]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync SPD template
	useEffect(() => {
		if (!spdTanggal || !withSpd) return;

		const effectiveSpdKlasifikasi = spdKlasifikasi || klasifikasi;
		const effectiveSpdPenomoran = spdPenomoran || penomoran;
		const template = generateTemplate(
			spdTanggal,
			effectiveSpdPenomoran,
			effectiveSpdKlasifikasi,
			spdNoTemplate,
			WC_NO_SPD
		);
		if (template && template !== spdNoTemplate) {
			setValue('spdNoTemplate', template, { shouldValidate: true, shouldDirty: true });
		}
	}, [spdTanggal, withSpd, spdPenomoran, spdKlasifikasi, penomoran, klasifikasi]);

	return (
		<TabsContent className='@container m-0' value='penomoran'>
			<div className='gap-1 @lg:flex'>
				<div className='form-content card @lg:max-w-[calc(50%-var(--spacing)*1)]'>
					<h5 className='font-bold'>Data Penomoran Surat Tugas</h5>
					<FormDateField
						control={control}
						description='Tanggal ditandatanganinya Surat Tugas'
						fieldName='tanggal'
						label='Tanggal TTD ST'
						required
					/>

					<FormPenomoranField
						control={control}
						defaultValue={defaultValues?.penomoran}
						disabled={!skpdId}
						fieldName='penomoranId'
						label='Penomoran ST'
						onValueChange={(item) => setPenomoran(item || null)}
						params={{ skpdId, tahun, status: STATUS.ACTIVE, kategori: 'SPT' }}
						required
					/>

					<FormKlasifikasiField
						control={control}
						defaultValue={defaultValues?.klasifikasi}
						fieldName='klasifikasiId'
						label='Klasifikasi Surat ST'
						onValueChange={(item) => {
							const selected = Array.isArray(item) ? item[0] : item;
							setKlasifikasi(selected || null);
							if (selected && withSpd && !spdKlasifikasiId) {
								setSpdKlasifikasi(selected);
								setValue('spdKlasifikasiId', selected.id, { shouldValidate: true, shouldDirty: true });
							}
						}}
						params={{ kategori: 'SPT' }}
						required
					/>

					<FormTextField
						control={control}
						description={`Otomatis disesuaikan saat tanggal, penomoran, atau klasifikasi dipilih. Placeholder: ${WC_NO_ST}, ${WC_KLASIFIKASI}, ${WC_KODE_SKPD}, ${WC_BULAN_ROMAWI}, ${WC_TAHUN}`}
						fieldName='noTemplate'
						label='Template Nomor ST (Opsional)'
						placeholder={`Contoh: B/${WC_KLASIFIKASI}/${WC_KODE_SKPD}/${WC_NO_ST}/${WC_BULAN_ROMAWI}/${WC_TAHUN}`}
					/>
				</div>
				<div className='form-content card bg-card/90 @lg:max-w-[calc(50%-var(--spacing)*1)]'>
					<h5 className='font-bold'>Data Penomoran SPD</h5>
					<FormDateField
						control={control}
						description='Tanggal ditandatanganinya Surat Perjalanan Dinas'
						disabled={!withSpd}
						fieldName='spdTanggal'
						label='Tanggal Ttd SPD'
						required={!!withSpd}
					/>

					<FormPenomoranField
						control={control}
						defaultValue={defaultValues?.spdPenomoran}
						disabled={!skpdId || !withSpd}
						fieldName='spdPenomoranId'
						label='Penomoran SPD'
						onValueChange={(item) => setSpdPenomoran(item || null)}
						params={{ skpdId, tahun, status: STATUS.ACTIVE, kategori: 'SPD' }}
						required={!!withSpd}
					/>

					<FormKlasifikasiField
						control={control}
						defaultValue={defaultValues?.spdKlasifikasi}
						disabled={!withSpd}
						fieldName='spdKlasifikasiId'
						label='Klasifikasi Surat SPD (Opsional)'
						onValueChange={(item) => {
							const selected = Array.isArray(item) ? item[0] : item;
							setSpdKlasifikasi(selected || null);
						}}
						params={{ kategori: 'SPD' }}
					/>

					<FormTextField
						control={control}
						description={`Otomatis disesuaikan saat tanggal, penomoran, atau klasifikasi dipilih. Placeholder: ${WC_NO_SPD}, ${WC_KLASIFIKASI}, ${WC_KODE_SKPD}, ${WC_BULAN_ROMAWI}, ${WC_TAHUN}`}
						disabled={!withSpd}
						fieldName='spdNoTemplate'
						label='Template Nomor SPD (Opsional)'
						placeholder={`Contoh: B/${WC_KLASIFIKASI}/${WC_KODE_SKPD}/${WC_NO_SPD}/${WC_BULAN_ROMAWI}/${WC_TAHUN}`}
					/>
				</div>
			</div>
		</TabsContent>
	);
};
