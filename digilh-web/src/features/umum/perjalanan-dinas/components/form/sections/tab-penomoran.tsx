'use client';

import { useEffect, useMemo, useState } from 'react';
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
	WC_BULAN,
	WC_KLASIFIKASI,
	WC_KODE,
	WC_NO,
	WC_SIFAT,
	WC_SKPD,
	WC_TAHUN
} from '@/shared/constants/surat';
import { resolveNomorSuratPreview } from '@/shared/utils/format';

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
	const penomoranId = useWatch({ control, name: 'penomoranId' });
	const noTemplate = useWatch({ control, name: 'noTemplate' });

	const spdTanggal = useWatch({ control, name: 'spdTanggal' });
	const spdPenomoranId = useWatch({ control, name: 'spdPenomoranId' });
	const spdNoTemplate = useWatch({ control, name: 'spdNoTemplate' });
	const spdKlasifikasiId = useWatch({ control, name: 'spdKlasifikasiId' });

	useEffect(() => {
		if (!penomoranId) setPenomoran(null);
	}, [penomoranId]);

	useEffect(() => {
		if (!spdPenomoranId) setSpdPenomoran(null);
	}, [spdPenomoranId]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: sync default spdTanggal from tanggal
	useEffect(() => {
		if (tanggal && !spdTanggal) {
			setValue('spdTanggal', tanggal, { shouldValidate: true, shouldDirty: true });
		}
	}, [tanggal]);

	const previewNoSt = useMemo(
		() =>
			resolveNomorSuratPreview({
				template: noTemplate,
				penomoranTemplate: penomoran?.template,
				tanggal,
				sifat: 'B',
				klasifikasiKode: klasifikasi?.kode?.trim(),
				kode: penomoran?.kode?.trim(),
				kodeSkpd: penomoran?.kodeSkpd?.trim(),
				noUrut: defaultValues?.noUrut,
				noPlaceholder: WC_NO
			}),
		[
			noTemplate,
			penomoran?.template,
			penomoran?.kode,
			penomoran?.kodeSkpd,
			tanggal,
			klasifikasi?.kode,
			defaultValues?.noUrut
		]
	);

	const effectiveSpdKlasifikasi = spdKlasifikasi || klasifikasi;
	const effectiveSpdPenomoran = spdPenomoran || penomoran;
	const previewNoSpd = useMemo(
		() =>
			resolveNomorSuratPreview({
				template: spdNoTemplate,
				penomoranTemplate: effectiveSpdPenomoran?.template,
				tanggal: spdTanggal,
				sifat: 'B',
				klasifikasiKode: effectiveSpdKlasifikasi?.kode?.trim(),
				kode: effectiveSpdPenomoran?.kode?.trim(),
				kodeSkpd: effectiveSpdPenomoran?.kodeSkpd?.trim(),
				noUrut: defaultValues?.spdNoUrut,
				noPlaceholder: WC_NO
			}),
		[
			spdNoTemplate,
			effectiveSpdPenomoran?.template,
			effectiveSpdPenomoran?.kode,
			effectiveSpdPenomoran?.kodeSkpd,
			spdTanggal,
			effectiveSpdKlasifikasi?.kode,
			defaultValues?.spdNoUrut
		]
	);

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
						onValueChange={(item) => {
							setPenomoran(item || null);
							if (item) {
								setValue('noTemplate', item.template?.trim() || null, {
									shouldValidate: true,
									shouldDirty: true
								});
							}
						}}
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
						description={`Preview: ${previewNoSt || '-'} (Wildcard: ${WC_SIFAT}, ${WC_KLASIFIKASI}, ${WC_KODE}, ${WC_SKPD}, ${WC_NO}, ${WC_BULAN}, ${WC_TAHUN})`}
						fieldName='noTemplate'
						label='Template Nomor ST (Opsional)'
						placeholder={
							penomoran?.template ||
							`${WC_SIFAT}/${WC_KLASIFIKASI}/${WC_SKPD}/${WC_NO}/${WC_BULAN}/${WC_TAHUN}`
						}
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
						onValueChange={(item) => {
							setSpdPenomoran(item || null);
							if (item) {
								setValue('spdNoTemplate', item.template?.trim() || null, {
									shouldValidate: true,
									shouldDirty: true
								});
							}
						}}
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
						description={`Preview: ${previewNoSpd || '-'} (Wildcard: ${WC_SIFAT}, ${WC_KLASIFIKASI}, ${WC_KODE}, ${WC_SKPD}, ${WC_NO}, ${WC_BULAN}, ${WC_TAHUN})`}
						disabled={!withSpd}
						fieldName='spdNoTemplate'
						label='Template Nomor SPD (Opsional)'
						placeholder={
							effectiveSpdPenomoran?.template ||
							`${WC_SIFAT}/${WC_KLASIFIKASI}/${WC_SKPD}/${WC_NO}/${WC_BULAN}/${WC_TAHUN}`
						}
					/>
				</div>
			</div>
		</TabsContent>
	);
};
