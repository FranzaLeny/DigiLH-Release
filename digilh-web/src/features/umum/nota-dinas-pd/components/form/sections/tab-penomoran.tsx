'use client';

import { useEffect, useMemo, useState } from 'react';
import { type Control, type UseFormSetValue, useWatch } from 'react-hook-form';

import { FormKlasifikasiField } from '@/features/umum/klasifikasi-surat/components/common/field-klasifikasi';
import type { SuratKlasifikasiListItem } from '@/features/umum/klasifikasi-surat/types';
import { FormPenomoranField } from '@/features/umum/penomoran/components/common/field-penomoran';
import type { PenomoranListItem } from '@/features/umum/penomoran/types';
import { FormDateField } from '@/shared/components/field/date';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { TabsContent } from '@/shared/components/ui/shadcn/tabs';
import { STATUS } from '@/shared/constants/status';
import { resolveNomorSuratPreview } from '@/shared/utils/format';
import { useGetOpsiPenomoranNotaDinas } from '../../../hooks';
import type { InputNotaDinasSchema, OutputNotaDinasSchema } from '../../../schema';
import type { NotaDinasPdDetail } from '../../../types';

type TabPenomoranProps = {
	control: Control<InputNotaDinasSchema, unknown, OutputNotaDinasSchema>;
	setValue: UseFormSetValue<InputNotaDinasSchema>;
	defaultValues?: Partial<NotaDinasPdDetail>;
};

export const TabPenomoran = ({ control, setValue, defaultValues }: TabPenomoranProps) => {
	const [penomoran, setPenomoran] = useState<PenomoranListItem | null>(
		defaultValues?.penomoran ?? null
	);
	const [klasifikasi, setKlasifikasi] = useState<SuratKlasifikasiListItem | null>(
		defaultValues?.klasifikasi ?? null
	);

	const skpdId = useWatch({ control, name: 'skpdId' });
	const tahun = useWatch({ control, name: 'tahun' });
	const tanggal = useWatch({ control, name: 'tanggal' });
	const penomoranId = useWatch({ control, name: 'penomoranId' });
	const noTemplate = useWatch({ control, name: 'noTemplate' });

	const { data: opsiPenomoran } = useGetOpsiPenomoranNotaDinas(skpdId, tahun);
	const matchedOpsi = useMemo(
		() => opsiPenomoran?.items.find((item) => item.id === penomoranId) ?? null,
		[opsiPenomoran?.items, penomoranId]
	);
	const matchedDefault = useMemo(
		() =>
			opsiPenomoran?.items.find(
				(item) => item.id === opsiPenomoran.defaultPenomoranId && item.skpdId === skpdId
			) ?? null,
		[opsiPenomoran?.items, opsiPenomoran?.defaultPenomoranId, skpdId]
	);

	useEffect(() => {
		if (!penomoranId) setPenomoran(null);
	}, [penomoranId]);

	useEffect(() => {
		if (!penomoranId && matchedDefault?.id) {
			setValue('penomoranId', matchedDefault.id, { shouldValidate: true, shouldDirty: true });
		}
	}, [penomoranId, matchedDefault?.id, setValue]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: isi wildcard default sekali saat auto-pilih penomoran pada draft baru
	useEffect(() => {
		if (noTemplate?.trim() || !matchedOpsi?.template?.trim()) return;
		setValue('noTemplate', matchedOpsi.template.trim(), { shouldValidate: true, shouldDirty: true });
	}, [matchedOpsi]);

	const effectivePenomoran = penomoran ?? matchedOpsi;
	const previewNomor = useMemo(
		() =>
			resolveNomorSuratPreview({
				template: noTemplate,
				penomoranTemplate: effectivePenomoran?.template,
				tanggal,
				sifat: 'B',
				klasifikasiKode: klasifikasi?.kode?.trim(),
				kode: effectivePenomoran?.kode?.trim(),
				kodeSkpd: effectivePenomoran?.kodeSkpd?.trim(),
				noUrut: defaultValues?.noUrut,
				noPlaceholder: '000'
			}),
		[
			noTemplate,
			effectivePenomoran?.template,
			effectivePenomoran?.kode,
			effectivePenomoran?.kodeSkpd,
			tanggal,
			klasifikasi?.kode,
			defaultValues?.noUrut
		]
	);

	return (
		<TabsContent className='card @container m-0' value='penomoran'>
			<div className='form-content'>
				<FormDateField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					description='Opsional saat draft; wajib diisi sebelum registrasi nomor'
					fieldName='tanggal'
					label='Tanggal Nota Dinas'
				/>
				<FormPenomoranField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					defaultValue={defaultValues?.penomoran}
					disabled={!skpdId || !tahun}
					fieldName='penomoranId'
					label='Buku Register Surat Keluar'
					onValueChange={(item) => {
						setPenomoran(item ?? null);
						if (item) {
							setValue('noTemplate', item.template?.trim() || null, {
								shouldValidate: true,
								shouldDirty: true
							});
						}
					}}
					params={{ skpdId, kategori: 'SURAT-KELUAR', tahun, status: STATUS.ACTIVE }}
					required
				/>
				<FormKlasifikasiField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					control={control}
					defaultValue={defaultValues?.klasifikasi}
					fieldName='klasifikasiId'
					label='Klasifikasi Surat'
					onValueChange={(item) => setKlasifikasi(item ?? null)}
					required
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					label='Preview Nomor Nota Dinas'
					value={previewNomor || '-'}
				/>
			</div>
		</TabsContent>
	);
};
